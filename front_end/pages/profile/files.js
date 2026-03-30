import Sidebar from '@/components/Sidebar';
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Files = () => {
  const [cinImage, setCinImage] = useState('');
  const [selfieImage, setSelfieImage] = useState('');

  useEffect(() => {
    // Fetch the images from the backend API using Axios
    axios
      .get('http://localhost:4000/validation/images')
      .then((response) => {
        const data = response.data;
        setCinImage(data.cinImage);
        setSelfieImage(data.selfieImage);
      })
      .catch((error) => {
        console.error('Error fetching images:', error);
      });
  }, []);

  return (
    <div>
      <Sidebar />
      <div className='pl-16 lg:pl-64 transition-all'>
        <h1 className="pl-6 pt-6 font-bold text-xl">My files :</h1>
        <p className="pl-6 text-lg">Here you can explore and find your files with ease.</p>
        <div className="p-6">
          {/*CIN Image */}
          <div>
            <h2 className="text-lg font-semibold py-2">CIN Image :</h2>
            <img src={`data:image/jpeg;base64,${cinImage}`} alt="CIN Image" />
          </div>
          {/*Selfie Image */}
          <div>
            <h2 className="text-lg font-semibold py-4">Selfie Image :</h2>
            <img src={`data:image/jpeg;base64,${selfieImage}`} alt="Selfie Image" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Files;