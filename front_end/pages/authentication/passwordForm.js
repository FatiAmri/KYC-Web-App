import {useState } from "react";
import classNames from "classnames";
import {AiOutlineEyeInvisible} from "react-icons/ai";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import axios from "axios";
import LOGO from "@/components/Logo";
import usePasswordToggle from "../../utils/usePasswordToggle";

export default function PasswordForm() {
  const router = useRouter();
  
  // show/hide password
  const [inputType, icon] = usePasswordToggle();

  const input = classNames(
    "w-full border border-gray-300 outline-none placeholder-gray-400 p-2 rounded-lg transition focus:ring-2 focus:ring-cyan-200"  
    );

  const label = classNames(
    "text-md leading-8 font-semibold text-gray-400"
  );

  const [inputs, setInputs]= useState({
    password: "",
    confirmpass: ""
  });

  const {password, confirmpass} = inputs;

  const onChange = e =>
    setInputs({ ...inputs, [e.target.name]: e.target.value });

  //Register the infos
    axios.defaults.withCredentials = true;
    const onSubmitForm = async (e) => {
      e.preventDefault();
        axios.post("http://localhost:4000/api/password", inputs)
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
                toast.info('Almost there !', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                    });
                router.push('/profile/edit')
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
        .then(err => console.log(err));
    };

  return (
    <>
      <div className="flex md:bg-cyan-200 h-screen w-screen">
          <LOGO/> 
        <div className="py-20 flex justify-center items-center mx-auto">
          <div className="container bg-white h-[500px] w-[800px] rounded-[48px] py-10"> 
            <div className="container relative top-8 mx-auto w-2/5">
              <h2 className="text-center text-3xl font-bold text-black">Join Us !</h2>
              
              {/* Form */}
              <form onSubmit={onSubmitForm} className="relative top-8">
                {/* Password*/}
                <div className="relative top-4">
                  <label className={label}>Password</label>
                  <div className="relative flex flex-col items-end justify-center">
                  {icon}
                    <input className={input} 
                          placeholder="Enter your password" 
                          type={inputType} 
                          name="password"
                          required
                          value={password}
                          onChange={e => onChange(e)}/>
                  </div>
                </div>
                {/* Confirmed Password*/}
                <div className="relative top-4">
                  <label className={label}>Confirm password</label>
                  <div className="relative flex flex-col items-end justify-center">
                    {icon}
                    <input className={input} 
                          placeholder="Confirm your password" 
                          type={inputType}
                          name="confirmpass"
                          required
                          value={confirmpass}
                          onChange={e => onChange(e)}/>
                  </div>
                </div>
                <p className="text-red-600 relative top-8 text-center">Password must be 8 characters long with one uppercase, one number, and one symbol.</p>
                {/* Button */}
                <div className="relative top-12">
                  <button className="font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-cyan-300 transition hover:bg-cyan-400" type="submit">Join Us</button>
                </div>      
              </form>
            </div>   
          </div>
        </div>
      </div>
    </>
  )
}
