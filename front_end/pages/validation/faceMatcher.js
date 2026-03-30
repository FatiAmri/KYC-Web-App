import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import Link from 'next/link';

const HomePage = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  const [faceDetectionActive, setFaceDetectionActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  //Load models
  useEffect(() => {
    const loadModels = async () => {
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
        faceapi.nets.faceExpressionNet.loadFromUri('/models')
      ]);
      console.log('Models loaded');
    };
    loadModels();
  }, []);

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      await new Promise((resolve) => {
        videoRef.current.onloadedmetadata = resolve;
      });

      const videoWidth = videoRef.current.videoWidth;
      const videoHeight = videoRef.current.videoHeight;

      videoRef.current.width = videoWidth;
      videoRef.current.height = videoHeight;

      const canvas = canvasRef.current;
      canvas.width = videoWidth;
      canvas.height = videoHeight;
      console.log('Video dimensions:', videoRef.current.videoWidth, videoRef.current.videoHeight);

      setFaceDetectionActive(true);
    } catch (error) {
      console.error('Error accessing the camera:', error);
    }
  };

  const startFaceDetection = async () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
  
    // Set the canvas dimensions to match the video dimensions
    canvas.width = videoRef.current.videoWidth || 0;
    canvas.height = videoRef.current.videoHeight || 0;
  
    setInterval(async () => {
      // Check if the video stream is present and accessible
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions();
  
        // Check if the detections are available
        if (detections && detections.length > 0) {
          const displaySize = { width: canvas.width, height: canvas.height };
          faceapi.matchDimensions(canvas, displaySize);
          const resizedDetections = faceapi.resizeResults(detections, displaySize);
  
          context.clearRect(0, 0, canvas.width, canvas.height);
          faceapi.draw.drawDetections(canvas, resizedDetections);
        }
      }
    }, 100);
  };    
  
  const startDetection = async () => {
    await startVideo();
    await startFaceDetection();
  };

  const getImageDescriptor = async () => {
    const video = videoRef.current;

    // Check if face detection model is loaded
    if (!faceapi.nets.ssdMobilenetv1.params) {
      // Load the face detection model
      await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
    }

    // Create a canvas element
    const canvas = document.createElement('canvas');
    canvas.width = video.width;
    canvas.height = video.height;
    const context = canvas.getContext('2d');

    // Draw the current video frame on the canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert the canvas image to an Image object
    const image = new Image();
    image.src = canvas.toDataURL();

    // Wait for the image to load
    await new Promise((resolve) => {
      image.onload = resolve;
    });

    // Create a hidden canvaselement
    const hiddenCanvas = document.createElement('canvas');
    hiddenCanvas.width = image.width;
    hiddenCanvas.height = image.height;
    const hiddenContext = hiddenCanvas.getContext('2d');

    // Draw the image on the hidden canvas
    hiddenContext.drawImage(image, 0, 0);

    // Perform face detection
    const detections = await faceapi.detectAllFaces(hiddenCanvas)
      .withFaceLandmarks()
      .withFaceDescriptors();

    // Extract the face descriptor if a face is detected
    if (detections.length > 0) {
      const faceDescriptor = detections[0].descriptor;
      return faceDescriptor;
    }

    // Return null if no face is detected
    return null;
  };

  const handleImageUpload = (event) => {
    setSelectedImage(event.target.files[0]);
  };

  axios.defaults.withCredentials = true;
  const selfieUploader = async () => {
    if (selectedImage) {
      try {
        // Create a FormData object
        const formData = new FormData();
        formData.append('selfie', selectedImage);

        // Send the image to the backend
        await axios.post('http://localhost:4000/validation/upload_selfie', formData)
        .then(res => {
            if (res.data.status === 200) {
              toast.success(res.data.message, {
                position: "top-right",
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
              });
              setCurrentStep(2);
              //router.push('/profile');
            } else {
              toast.error(res.data.message, {
                position: "top-right",
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "light",
              });
            }
          })
        .catch(err => console.log(err));
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const handleImageMatcher = async () => {
    // The FaceDetected Descriptor
    const faceDescriptor = await getImageDescriptor();
  
    // // The selfie Descriptor
    const imageURL = URL.createObjectURL(selectedImage);
    const image = await faceapi.fetchImage(imageURL);
  
    const detections = await faceapi.detectAllFaces(image)
      .withFaceLandmarks()
      .withFaceDescriptors();
    const selfieDescriptor = detections.length > 0 ? detections[0].descriptor : null;
  
    // The distance threshold for determining a match
    const distanceThreshold = 0.6;
  
    const faceMatcher = new faceapi.FaceMatcher([faceDescriptor], distanceThreshold);
    const bestMatch = faceMatcher.findBestMatch(selfieDescriptor);
  
    const facesMatched = bestMatch.label !== 'unknown';
    let ismatched = false;
    
    if (facesMatched) {
      ismatched = true;
    } else {
      ismatched = false;
    }
  
    // Stop the camera and clear the video before redirection
    stopCamera();
    videoRef.current = null;
  
    // Send the facesMatched value to the backend
    try {
      await axios.post('http://localhost:4000/validation/face_match', { ismatched })
      .then((res) => {
        router.push('/profile');
        if(res.data.status === 200){
          toast.success(res.data.message, {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          });
        }else{
          toast.error(res.data.message, {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "light",
          });
        }
      })
      .catch((error) => {
        console.error(error); // Handle any error that occurs during the request
      });
    } catch (error) {
      console.error('Error sending facesMatched to the backend:', error);
    }
  };  

  return (
        <div className="m-20">
          <h1 className="text-center text-4xl text-blak font-bold">2. KYC Face Verification</h1>
          <p className="text-center text-gray-500 text-lg mt-4">
            Upload your selfie and verify if it matches the face detected from your video stream.
          </p>

          {/* Upload Selfie */}
          {currentStep === 1 && (
          <div className="flex gap-4 justify-center m-24">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />
            <button
              className="bg-cyan-400 font-bold text-md text-center py-2 px-12 rounded text-white transition hover:bg-cyan-500"
              onClick={selfieUploader}
              disabled={!selectedImage}
            >
              Upload
            </button>
              <Link href="/profile">
                <button
                  className="bg-red-500 font-bold text-md text-center py-2 px-16 rounded text-white transition hover:bg-red-700"
                  type="button">
                  Skip
                </button>
              </Link>
          </div>
          )}

          {/* Start Detection Button and Video Stream */}
          {currentStep === 2 && (
          <>
            <div className="flex justify-center">
              <video ref={videoRef} autoPlay muted width={640} height={480} className='border-2 border-gray-400 mt-4'></video>
              <canvas ref={canvasRef} className="absolute"></canvas>
            </div>

            <div className="flex justify-center gap-4 mt-4">
              <button
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                onClick={startDetection}
                disabled={faceDetectionActive}
              >
                Start detection
              </button>

              <button
                className="bg-blue-500 hover:bg-blue-700 cursor-progress text-white font-bold py-2 px-4 rounded"
                onClick={handleImageMatcher}
              >
                Match Selfie
              </button>
          </div>
          </>
          )}

          {/* Match Selfie Button */}
          
        </div>
  );
};

export default HomePage;
