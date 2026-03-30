const express = require("express");
const router = express.Router();
const { pool } = require("../dbConfig");
const jwt = require('jsonwebtoken');

const multer = require('multer');
const fs = require('fs');
const { createWorker } = require('tesseract.js');
const faceapi = require('face-api.js');

const { createCanvas, loadImage } = require('canvas');
const canvas = require('canvas');
const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

// Middlewares
// Configure Multer
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/// FUNCTIONS
const resizeAndStoreImage = async (imagePath, req, imageType) => {
    const targetWidth = 614;
    const targetHeight = 381;
    const image = await loadImage(imagePath);
  
    const canvas = createCanvas(targetWidth, targetHeight);
    const context = canvas.getContext('2d');
  
    context.drawImage(image, 0, 0, targetWidth, targetHeight);
  
    const resizedImage = canvas.toDataURL('image/jpeg');
    const resizedImageBuffer = Buffer.from(resizedImage.split(',')[1], 'base64');
  
    try {
      const claims = getJwtToken(req);
  
      // Check if the user exists in the validation table
      const userValidation = await pool.query('SELECT * FROM "images" WHERE user_id = $1', [claims.id]);
  
      if (userValidation.rows.length === 0) {
        // User does not exist in the validation table, so insert a new row
        await pool.query('INSERT INTO "images" (user_id, ' + imageType + ') VALUES ($1, $2)',
          [claims.id, resizedImageBuffer]);
      } else {
        // User already exists in the validation table, update the existing row
        const updateQuery = 'UPDATE "images" SET ' + imageType + ' = $1 WHERE user_id = $2';
        await pool.query(updateQuery, [resizedImageBuffer, claims.id]);
      }
  
      console.log('Resized ' + imageType + ' saved to the database.');
    } catch (error) {
      console.error('Error saving resized ' + imageType + ' to the database:', error);
      throw error;
    }
  
    return resizedImage;
  };

  async function getcardVersion(imgPath) {
    await faceapi.nets.ssdMobilenetv1.loadFromDisk('models');
    await faceapi.nets.faceLandmark68Net.loadFromDisk('models');
    await faceapi.nets.faceRecognitionNet.loadFromDisk('models');
  
    const img = await canvas.loadImage(imgPath);
    const detections = await faceapi.detectAllFaces(img).withFaceLandmarks();
  
    if (detections.length > 0) {
      let largestFace = null;
      let largestFaceSize = 0;
  
      for (const detection of detections) {
        const landmarks = detection.landmarks;
        const faceSize = landmarks.getRightEye()[0].x - landmarks.getLeftEye()[3].x;
  
        if (faceSize > largestFaceSize) {
          largestFaceSize = faceSize;
          largestFace = detection;
        }
      }
  
      if (largestFace) {
        const landmarks = largestFace.landmarks;
        const leftEye = landmarks.getLeftEye()[3];
        const rightEye = landmarks.getRightEye()[0];
        const centerPoint = {
          x: (leftEye.x + rightEye.x) / 2,
          y: (leftEye.y + rightEye.y) / 2
        };
  
        let facePosition = '';
  
        if (centerPoint.x < img.width / 2) {
          console.log('Largest face is on the left.');
          facePosition = 'LEFT';
        } else {
          console.log('Largest face is on the right.');
          facePosition = 'RIGHT';
        }
  
        return facePosition;
      }
    } else {
      console.log('No faces detected.');
    }
  }

// Initialize worker and language
let worker;
async function initializeWorker() {
  if (!worker) {
    worker = await createWorker();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
  }

  return worker;
}

async function performOCR(imagePath, topLeftX, topLeftY, bottomRightX, bottomRightY) {
    const worker = await initializeWorker();
    const { data: { text } } = await worker.recognize(imagePath, {
      rectangle: { left: topLeftX, top: topLeftY, width: bottomRightX - topLeftX, height: bottomRightY - topLeftY },
    });
    return text;
  }

  async function getImageData(imagePath, facePosition) {

    try {
      let ocr_cin, ocr_firstname, ocr_lastname;
  
      if (facePosition === 'RIGHT') {
        ocr_cin = await performOCR(imagePath, 428, 295, 560, 325);
  
        ocr_firstname = await performOCR(imagePath, 9, 106, 126, 144);
  
        ocr_lastname = await performOCR(imagePath, 4, 157, 122, 189);
  
      } else if (facePosition === 'LEFT') {
        ocr_cin = await performOCR(imagePath, 74, 335, 190, 370);
  
        ocr_firstname = await performOCR(imagePath, 208, 86, 356, 125);
  
        ocr_lastname = await performOCR(imagePath, 214, 130, 348, 160);
  
      } else {
        // Handle unsupported facePosition value or error case
        throw new Error('Invalid facePosition');
      }
  
      console.log('CIN:', ocr_cin);
      console.log('First Name:', ocr_firstname);
      console.log('Last Name:', ocr_lastname);
  
      return { CIN: ocr_cin, FirstName: ocr_firstname, LastName: ocr_lastname };
    } catch (error) {
      console.error('Error performing OCR:', error);
    }
  }

  function getJwtToken(req) {
    const cookie = req.cookies.access_token;
  
    if (!cookie) {
      throw new Error('Missing access token');
    }
  
    const claims = jwt.verify(cookie, process.env.jwtSecret);
  
    if (!claims) {
      throw new Error('Invalid access token');
    }
  
    return claims;
  }
  
  async function performComparison(text, req) {
    try {
      const claims = getJwtToken(req);
  
      //check if the user exists in the kycUsers table
      const user = await pool.query('SELECT * FROM "KycUsers" WHERE id = $1', [claims.id]);
  
      if (!user.rows[0]) {
        return { status: 400, message: 'User not found' };
      }
  
      //check if the user exists in the validation table
      const userValidation = await pool.query('SELECT * FROM "validation" WHERE user_id = $1', [claims.id]);
  
      let verified_firstname = true;
      let verified_lastname = true;
      let verified_cin = true;
  
      const { firstname, lastname, cin } = user.rows[0];
      const { FirstName, LastName, CIN } = text;
  
      if ( firstname === FirstName.trim() && lastname === LastName.trim() && cin === CIN.trim()) {
        if (userValidation.rows.length === 0) {
          // User does not exist in validation table, so insert a new row
          await pool.query('INSERT INTO "validation" (ocr_firstname, ocr_lastname, ocr_cin, verified_firstname, verified_lastname, verified_cin, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
        } else {
          // User already exists in validation table, update the existing row
          await pool.query('UPDATE "validation" SET ocr_firstname = $1, ocr_lastname = $2, ocr_cin = $3, verified_firstname = $4, verified_lastname = $5, verified_cin = $6 WHERE user_id = $7',
            [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
        }
        return { status: 200, message: 'The card OCR validation passed successfully' };
      } else {
        if (firstname !== FirstName.trim()) {
          verified_firstname = false;
        }
  
        if (lastname !== LastName.trim()) {
          verified_lastname = false;
        }
  
        if (cin !== CIN.trim()) {
          verified_cin = false;
        }
  
        if (userValidation.rows.length === 0) {
          // User does not exist in validation table, so insert a new row
          await pool.query('INSERT INTO "validation" (ocr_firstname, ocr_lastname, ocr_cin, verified_firstname, verified_lastname, verified_cin, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
        } else {
          // User already exists in validation table, update the existing row
          await pool.query('UPDATE "validation" SET ocr_firstname = $1, ocr_lastname = $2, ocr_cin = $3, verified_firstname = $4, verified_lastname = $5, verified_cin = $6 WHERE user_id = $7',
            [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
        }
        if (!verified_firstname && !verified_lastname && !verified_cin) {
          return { status: 400, message: 'All the entered data is incorrect' };
        } else if (!verified_firstname && !verified_lastname) {
          return { status: 400, message: 'The first name and last name are incorrect' };
        } else if (!verified_firstname && !verified_cin) {
          return { status: 400, message: 'The first name and CIN are incorrect' };
        } else if (!verified_lastname && !verified_cin) {
          return { status: 400, message: 'The last name and CIN are incorrect' };
        } else if (!verified_firstname) {
          return { status: 400, message: 'The first name is incorrect' };
        } else if (!verified_lastname) {
          return { status: 400, message: 'The last name is incorrect' };
        } else if (!verified_cin) {
          return { status: 400, message: 'The CIN is incorrect' };
        }
  
        return { status: 400, message: 'The validation process failed. Please re-upload the card' };
      }
    } catch (error) {
      return { status: 500, message: 'Internal server error' };
    }
  }

  // Route
  router.post('/upload_cin', upload.single('image'), async (req, res) => {
    try {
      console.log('Uploaded file:', req.file);
      const image = req.file.buffer;
  
      if (!image) {
        console.log("image not recieved");
      }
  
      // Perform OCR on the uploaded image
      await resizeAndStoreImage(image, req, 'cin_image');
  
      // Return a response or redirect to the next step
      res.json({ status: 200, message: "File uploaded successfully" });
    } catch (error) {
      res.status(500).json({ error: "File upload failed" });
    }
  });

  async function getAndStoreImageData(imagePath, facePosition, req) {

    try {
      let ocr_cin, ocr_firstname, ocr_lastname;
  
      const claims = getJwtToken(req);
  
      // Check if the user exists in the kycUsers table using their ID
      const user = await pool.query('SELECT * FROM "KycUsers" WHERE id = $1', [claims.id]);
  
      if (!user.rows[0]) {
        return { status: 400, message: 'User not found' };
      }
  
      //check if the user exists in the validation table
      const userValidation = await pool.query('SELECT * FROM "validation" WHERE user_id = $1', [claims.id]);
  
      if (facePosition === 'RIGHT') {
        ocr_cin = await performOCR(imagePath, 428, 295, 560, 325);
  
        ocr_firstname = await performOCR(imagePath, 9, 106, 126, 144);
  
        ocr_lastname = await performOCR(imagePath, 4, 157, 122, 189);
  
      } else if (facePosition === 'LEFT') {
        ocr_cin = await performOCR(imagePath, 74, 335, 190, 370);
  
        ocr_firstname = await performOCR(imagePath, 208, 86, 356, 125);
  
        ocr_lastname = await performOCR(imagePath, 214, 130, 348, 160);
  
      } else {
        // Handle unsupported facePosition value or error case
        throw new Error('Invalid facePosition');
      }
  
      if (userValidation.rows.length === 0) {
        // User does not exist in validation table, so insert a new row
        await pool.query('INSERT INTO "validation" (ocr_firstname, ocr_lastname, ocr_cin, user_id) VALUES ($1, $2, $3, $4)',
          [ocr_firstname, ocr_lastname, ocr_cin, claims.id]);
      } else {
        // User already exists in validation table, update the existing row
        await pool.query('UPDATE "validation" SET ocr_firstname = $1, ocr_lastname = $2, ocr_cin = $3 WHERE user_id = $4',
          [ocr_firstname, ocr_lastname, ocr_cin, claims.id]);
      }
  
      console.log('CIN:', ocr_cin);
      console.log('First Name:', ocr_firstname);
      console.log('Last Name:', ocr_lastname);
  
      return { CIN: ocr_cin, FirstName: ocr_firstname, LastName: ocr_lastname };
    } catch (error) {
      console.error('Error performing OCR:', error);
    }
  }

  router.post('/upload1', upload.single('image'), async (req, res) => {
    try {
      console.log('Uploaded file:', req.file);
      const image = req.file.buffer;
  
      if (!image) {
        console.log("image not recieved");
      }
  
      // Perform OCR on the uploaded image
      const resizedImagePath = await resizeAndStoreImage(image, req, 'cin_image');
      const cardVersion = await getcardVersion(resizedImagePath);
      await getImageData(resizedImagePath, cardVersion, req);
  
      // Return a response or redirect to the next step
      res.json({ status: 200, message: "File uploaded successfully" });
  
      console.log('cin uploaded successfully.');
    } catch (error) {
      console.error(error);
      res.status(400).json({ error: error.message });
    }
  });