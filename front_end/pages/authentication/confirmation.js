import Link from "next/link";
import {useState } from "react";
import {FiAlertTriangle} from 'react-icons/fi';
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import axios from "axios";
import LOGO from "@/components/Logo";


export default function Login() {
  const router = useRouter();

  // Login with Email & Password
  const [inputs, setInputs]= useState({
    verificationCode: ""
  });

  const { verificationCode } = inputs;

  const onChange = e =>
    setInputs({ ...inputs, [e.target.name]: e.target.value });

    axios.defaults.withCredentials = true;
    const onSubmitForm = async (e) => {
      e.preventDefault();
        axios.post("http://localhost:4000/api/verify-email", inputs)
        .then(res => {
            if(res.data.status === 200 ){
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
                router.push('/validation/cardocr')
            }else{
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
        .then(err => console.log(err));
    };

  return (
    <>
      <div className="flex md:bg-orange-800/80 h-screen w-screen">
        <div className="h-full hidden md:inline md:w-1/3">
          <LOGO/>
          <p className="mt-48 p-14 text-center text-4xl text-extrabold text-white">Verify to Sign Up.</p>
        </div>

        <div className="container bg-white h-full w-full md:w-2/3 lg:rounded-tl-[48px]">
          {/* Warning */}
            <div className="flex justify-center items-center mx-auto text-lg  mt-8 text-center text-red-600 font-semibold rounded-lg w-[600px] h-[70px]">
                <span className="pl-2 py-2"><FiAlertTriangle size='50'/></span>
                <p className="p-2 pr-4">Identity verification required.</p>
            </div>
          <div className="container relative top-8 mx-auto w-1/2">
            <h2 className=" text-lg font-bold text-black">Welcom, just 1 step away to create your account !</h2>
            
            <p className="text-lg font-semibold text-black relative top-4">Verify by Email</p>
            <p className=" font-semibold text-gray-400 relative top-8">
                An email with the verification code has been sent to ***@gmail.com. Please use this code for email 1-step verification.
            </p>
            {/* Form */}
            <form onSubmit={onSubmitForm} className="relative top-12">
              {/* Email */} 
              <div>
                <label className="text-md leading-8 font-semibold text-black">Verification code :</label>
                <input className="w-full border border-gray-300 outline-none placeholder-gray-400 p-2 rounded-lg transition focus:ring-2 focus:ring-cyan-200"
                       placeholder="Enter the verification code" 
                       type="verificationCode" 
                       name="verificationCode"
                       required
                       value={verificationCode}
                       onChange={e => onChange(e)}/>
              </div>
              {/* Button */}
              <div className="relative top-8">
                <button className="font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-cyan-300 transition hover:bg-cyan-400" type="submit">Confirm</button>
              </div>
              <div className="relative text-center top-10">
                <a href="#" 
                   className="font-medium text-cyan-300 transition hover:text-cyan-400"
                   onClick={() => toast.info('A new verification code has been sent to your email. If you have not received it, please double-check that the email you entered is valid and belongs to a real person or inbox.')}>Didn't recieve the code ?</a> 
              </div>
                         
            </form>
          </div>
        </div>
      </div>
    </>
  )
}
