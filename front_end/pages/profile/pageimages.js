import Sidebar from "@/components/Sidebar";
import React, { useEffect, useRef } from 'react';
import axios from 'axios';

function Files() {
  const cinCanvasRef = useRef(null);
  const selfieCanvasRef = useRef(null);

  useEffect(() => {
    const cinCanvas = cinCanvasRef.current;
    const cinContext = cinCanvas.getContext('2d');

    const selfieCanvas = selfieCanvasRef.current;
    const selfieContext = selfieCanvas.getContext('2d');

    // Fetch the image data from the backend
    axios
      .get('http://localhost:4000/validation/images2')
      .then(response => {
        const { cinImage, selfieImage } = response.data;

        const cinImageObj = new Image();
        cinImageObj.onload = () => {
          // Adjust the canvas size to match the image dimensions
          cinCanvas.width = cinImageObj.width;
          cinCanvas.height = cinImageObj.height;

          // Draw the image on the canvas
          cinContext.drawImage(cinImageObj, 0, 0);
        };
        cinImageObj.src = `data:image/jpeg;base64,${cinImage}`;

        const selfieImageObj = new Image();
        selfieImageObj.onload = () => {
          // Adjust the canvas size to match the image dimensions
          selfieCanvas.width = selfieImageObj.width;
          selfieCanvas.height = selfieImageObj.height;

          // Draw the image on the canvas
          selfieContext.drawImage(selfieImageObj, 0, 0);
        };
        selfieImageObj.src = `data:image/jpeg;base64,${selfieImage}`;
      })
      .catch(error => {
        console.error('Error fetching images', error);
      });
  }, []);

  return (
    <div>
      <Sidebar />
      <div className='pl-16 lg:pl-64 transition-all'>
        <h1 className="pl-6 pt-6 font-bold text-xl">My files :</h1>
        <p className="pl-6 text-lg">Here you can explore and find your files with ease.</p>
        <div className="p-6">
          <div>
            <h2 className="text-lg font-semibold py-2">CIN Image :</h2>
            <canvas ref={cinCanvasRef} />
          </div>
          <div>
            <h2 className="text-lg font-semibold py-4">Selfie Image :</h2>
            <canvas ref={selfieCanvasRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Files;
