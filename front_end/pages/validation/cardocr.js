import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import Link from "next/link";

export default function CardOCR() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const handleFileChange = (event) => {
    setImageFile(event.target.files[0]);
  };

  axios.defaults.withCredentials = true;
  const uploadImage = async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
        await axios.post('http://localhost:4000/validation/upload_cin', formData)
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
              //router.push('/validation/faceMatcher');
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
      
  };
  
  const performComparaison = async (event) => {
    toast.info("Please wait !", {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
    });
    try {
        await axios.post('http://localhost:4000/validation/compare')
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
              //router.push('/validation/faceMatcher');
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
            router.push('/validation/faceMatcher');
          })
          .catch(err => console.log(err));
    } catch (error) {
      console.error('Error uploading image:', error);
    }
      
  };

  return (
    <>
      <div className="m-20">
        <h1 className="text-center text-4xl text-black font-bold">1. KYC Identity Verification</h1>
        <p className="text-center text-gray-500 text-lg mt-6">
          Upload your CIN card and verify the accuracy of the entered information to validate your identity.
        </p>
        <div className="flex justify-center mt-20">
          <div className="flex gap-4">
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <button
              className="bg-cyan-400 font-bold text-md text-center py-2 px-12 rounded text-white transition hover:bg-cyan-500"
              type="button"
              onClick={uploadImage}
              disabled={!imageFile}
            >
              Upload
            </button>
            {currentStep !== 2 ? (
              <Link href="/validation/faceMatcher">
                <button
                  className="bg-red-500 font-bold text-md text-center py-2 px-16 rounded text-white transition hover:bg-red-700"
                  type="button"
                >
                  Skip
                </button>
              </Link>
            ) : (
              <button
                className="bg-cyan-400 font-bold text-md text-center py-2 px-10 rounded-md cursor-progress text-white transition hover:bg-cyan-500"
                type="button"
                onClick={performComparaison}
              >
                Perform OCR
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}