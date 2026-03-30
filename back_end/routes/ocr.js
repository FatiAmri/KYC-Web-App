const express = require("express");
const router = express.Router();
const { pool } = require("../dbConfig");
const jwt = require('jsonwebtoken');

const multer = require('multer');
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

// Functions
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

async function performOCR(worker, imagePath, rectangle) {
  const { data: { text } } = await worker.recognize(imagePath, { rectangle });
  return text;
}

async function getImageData(imagePath, facePosition) {
  try {
    const worker = await initializeWorker(); // Initialize the worker only once
    const rectangles = []; // An array to store the OCR rectangles

    // Define the rectangles based on the facePosition
    if (facePosition === 'RIGHT') {
      rectangles.push(
        { left: 428, top: 295, width: 560 - 428, height: 325 - 295 },
        { left: 9, top: 106, width: 126 - 9, height: 144 - 106 },
        { left: 4, top: 157, width: 122 - 4, height: 189 - 157 }
      );
    } else if (facePosition === 'LEFT') {
      rectangles.push(
        { left: 74, top: 335, width: 190 - 74, height: 370 - 335 },
        { left: 208, top: 86, width: 356 - 208, height: 125 - 86 },
        { left: 214, top: 130, width: 348 - 214, height: 160 - 130 }
      );
    } else {
      // Handle unsupported facePosition value or error case
      throw new Error('Invalid facePosition');
    }

    // Perform OCR on each rectangle sequentially and get the results
    const ocr_cin = await performOCR(worker, imagePath, rectangles[0]);
    const ocr_firstname = await performOCR(worker, imagePath, rectangles[1]);
    const ocr_lastname = await performOCR(worker, imagePath, rectangles[2]);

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

    // Check if the user exists in the kycUsers table using their ID
    const user = await pool.query('SELECT * FROM "KycUsers" WHERE id = $1', [claims.id]);

    if (!user.rows[0]) {
      return { status: 400, message: 'User not found' };
    }

    //check if the user exists in the validation table
    const userValidation = await pool.query('SELECT * FROM "validation" WHERE user_id = $1', [claims.id]);

    const { firstname, lastname, cin } = user.rows[0];
    const { FirstName, LastName, CIN } = text;

    let verified_firstname = firstname === FirstName.trim();
    let verified_lastname = lastname === LastName.trim();
    let verified_cin = cin === CIN.trim();

    if (userValidation.rows.length === 0) {
      // User does not exist in validation table, so insert a new row
      await pool.query('INSERT INTO "validation" (ocr_firstname, ocr_lastname, ocr_cin, verified_firstname, verified_lastname, verified_cin, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
    } else {
      // User already exists in validation table, update the existing row
      await pool.query('UPDATE "validation" SET ocr_firstname = $1, ocr_lastname = $2, ocr_cin = $3, verified_firstname = $4, verified_lastname = $5, verified_cin = $6 WHERE user_id = $7',
        [FirstName.trim(), LastName.trim(), CIN.trim(), verified_firstname, verified_lastname, verified_cin, claims.id]);
    }

    if (verified_firstname && verified_lastname && verified_cin) {
      return { status: 200, message: 'The card OCR validation passed successfully' };
    } else {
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

async function validationResult(user) {
  try {
    let verified_firstname = user.rows[0].verified_firstname;
    let verified_lastname = user.rows[0].verified_lastname;
    let verified_cin = user.rows[0].verified_cin;

    if (verified_firstname === false && verified_lastname === false && verified_cin === false) {
      return { status: 400, message: 'All the entered data is incorrect' };
    } else if (verified_firstname === false && verified_lastname === false) {
      return { status: 400, message: 'The first name and last name are incorrect' };
    } else if (verified_firstname === false && verified_cin === false) {
      return { status: 400, message: 'The first name and CIN are incorrect' };
    } else if (verified_lastname === false && verified_cin === false) {
      return { status: 400, message: 'The last name and CIN are incorrect' };
    } else if (verified_firstname === false) {
      return { status: 400, message: 'The first name is incorrect' };
    } else if (verified_lastname === false) {
      return { status: 400, message: 'The last name is incorrect' };
    } else if (verified_cin === false) {
      return { status: 400, message: 'The CIN is incorrect' };
    }

    // Uncomment the following line if you want to return a default error message
    // return { status: 400, message: 'The validation process failed. Please re-upload the card' };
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

router.post('/compare', async (req, res) => {
  try {
    const claims = getJwtToken(req);

    // Retrieve the resized image from the database
    const result = await pool.query("SELECT cin_image FROM images WHERE user_id = $1", [claims.id]);
    const resizedImage = result.rows[0].cin_image;

    // Perform OCR on the uploaded image
    const cardVersion = await getcardVersion(resizedImage);
    const ocrData = await getImageData(resizedImage, cardVersion);

    // Compare the extracted text with user data
    const comparisonResult = await performComparison(ocrData, req);

    res.json(comparisonResult);

    console.log('Card processing completed.');
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

router.post('/upload_selfie', upload.single('selfie'), async (req, res) => {
  try {
    console.log('Uploaded selfie_image:', req.file);
    const image = req.file.buffer;

    if (!image) {
      console.log("image not received");
    }

    await resizeAndStoreImage(image, req, 'selfie_image');

    // Return a response or redirect to the next step
    res.json({ status: 200, message: "selfie uploaded successfully" });
  } catch (error) {
    res.status(500).json({ error: "File upload failed" });
  }
});

router.get("/ocr_user", async (req, res) => {
  try {
    const claims = getJwtToken(req);

    const user = await pool.query('SELECT * FROM "validation" WHERE user_id = $1', [claims.id]);
    // console.log(user.rows);
    const validation = await validationResult(user);
    if (user.rows.length < 1) {

      const response = {
        user: [{
          verified_firstname : null ,
          verified_lastname : null ,
          verified_cin : null,
          face_matched: null
        }],
        validation: {
          status: 400 ,
          message : 'any message'
        }
      };

      res.json(response);
    } else {

      const response = {
        user: user.rows,
        validation: validation
      };

      res.json(response);

    }
  } catch (error) {
    res.status(401).send({ message: 'Unauthenticated' });
  }
});

// Endpoint for retrieving an image
router.get('/images', async (req, res) => {
  try {
    const claims = getJwtToken(req);

    const result = await pool.query('SELECT * FROM "images" WHERE user_id = $1', [claims.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Images not found' });
    }

    const cinImageData = result.rows[0].cin_image.toString('base64');
    const selfieImageData = result.rows[0].selfie_image.toString('base64');

    res.json({ cinImage: cinImageData, selfieImage: selfieImageData });
  } catch (error) {
    console.error('Error fetching images', error);
    res.sendStatus(500);
  }
});

router.get('/images3', async (req, res) => {
  try {
    const claims = getJwtToken(req);

    // Check if the user exists in the validation table
    const result = await pool.query('SELECT * FROM "images" WHERE user_id = $1', [claims.id]);
    console.log(claims.id);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Images not found' });
    }

    const imageArray = result.rows.map(row => {
      const imageBuffer = Object.values(row)[0]; // Get the first image column value, assuming all columns are image columns
      const base64Image = imageBuffer.toString('base64');
      return base64Image;
    });

    // Send the array of base64-encoded images in the response as JSON
    res.json({ images: imageArray });
  } catch (error) {
    console.error('Error fetching images', error);
    res.sendStatus(500);
  }
});

// Define a route to handle the incoming POST request
router.post('/face_match', async (req, res) => {
  const { ismatched } = req.body; // Assuming the boolean value is sent in the request body

  try {
    const claims = getJwtToken(req);

    //check if the user exists in the kycUsers table
    const user = await pool.query('SELECT * FROM "KycUsers" WHERE id = $1', [claims.id]);

    if (!user.rows[0]) {
      return { status: 400, message: 'User not found' };
    }

    //check if the user exists in the validation table
    const userValidation = await pool.query('SELECT * FROM "validation" WHERE user_id = $1', [claims.id]);
    console.log(userValidation);
    if (userValidation.rows.length === 0) {
      // User does not exist in validation table, so insert a new row
      await pool.query('INSERT INTO "validation" (face_matched, user_id) VALUES ($1, $2)',
        [ismatched, claims.id]);
    } else {
      // User already exists in validation table, update the existing row
      await pool.query('UPDATE "validation" SET face_matched = $1 WHERE user_id = $2',
        [ismatched, claims.id]);
    }

    // Process the received boolean value as needed
    if (ismatched) {
      res.json({ status: 200, message: 'Faces are matched' });
    } else {
      res.json({ status: 400, message: 'Faces are not matched' });
    }

  } catch (error) {
    console.error('Error matching faces:', error);
    throw error;
  }
});

module.exports = router;