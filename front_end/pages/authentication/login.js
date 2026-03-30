import Link from "next/link";
import {useState } from "react";
import classNames from "classnames";
import {AiOutlineEyeInvisible} from "react-icons/ai";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import axios from "axios";
import LOGO from "@/components/Logo";
import usePasswordToggle from "../../utils/usePasswordToggle";
//required for metamask
const { ethereum } = typeof window !== "undefined" ? window : {};
//required for google
import {GoogleAuthProvider, signInWithPopup} from 'firebase/auth';
import {auth} from '../../utils/firebase';

export default function Login() {

  // show/hide password
  const [inputType, icon] = usePasswordToggle();

  const router = useRouter();
  
  const input = classNames(
    "w-full border border-gray-300 outline-none placeholder-gray-400 p-2 rounded-lg transition focus:ring-2 focus:ring-cyan-200"  );

  const label = classNames(
    "text-md leading-8 font-semibold text-gray-400"
  );

  // Login with Email & Password
  const [inputs, setInputs]= useState({
    email: "",
    password: ""
  });

  const {email, password} = inputs;

  const onChange = e =>
    setInputs({ ...inputs, [e.target.name]: e.target.value });

    axios.defaults.withCredentials = true;
    const onSubmitForm = async (e) => {
      e.preventDefault();
        axios.post("http://localhost:4000/api/login", inputs)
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
                router.push('/profile')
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

// Login with google
const googleProvider = new GoogleAuthProvider();
  const GoogleLogin = async () =>{
      try{
          const result = await signInWithPopup(auth, googleProvider);
          const Data = { googleName: result.user.displayName, email: result.user.email };
          // Endpoint to login with google
          axios.post("http://localhost:4000/api/google/login", Data)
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
                  router.push('/profile')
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
      }catch (error){
          console.log(error);
      }
  }

//Login with MetaMask
const [error, setError] = useState("");

const checkEthereumExists = () => {
  if (!ethereum) {
    setError("Please Install MetaMask.");
    return false;
  }
  return true;
};

const connectWallet = async () => {
  setError("");
  if (checkEthereumExists()) {
    try {
      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });
      // Endpoint to login with metamask
        const Data = { walletName: accounts[0] };
        axios.post("http://localhost:4000/api/metamask/login", Data)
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
                router.push("/profile");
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
        
          
    } catch (err) {
      setError(err.message);
      return;
    }
  }
};

  return (
    <>
      <div className="flex md:bg-cyan-200 h-screen w-screen">
        <div className="h-full hidden md:inline md:w-1/3">
          <LOGO/>
          <p className="mt-40 p-14 text-center text-4xl text-extrabold text-white">Find Best Services Here.</p>
        </div>

        <div className="container bg-white h-full w-full md:w-2/3 lg:rounded-tl-[48px]">
          <p className="mt-8 pr-6 text-right text-sm text-black">Don't have an account yet? 
          <Link href="/authentication/signup" className="font-medium text-cyan-300 hover:text-cyan-400"> Sign up now</Link>
          </p>
          <div className="container relative top-8 mx-auto w-2/5">
            <h2 className="text-center text-3xl font-bold text-black">Welcome back !</h2>
            
            {/* Form */}
            <form onSubmit={onSubmitForm} className="relative top-8">
              {/* Email */} 
              <div>
                <label className={label}>Email or Phone Number</label>
                <input className={input} 
                       placeholder="Enter your email or your phone" 
                       type="email" 
                       name="email"
                       required
                       value={email}
                       onChange={e => onChange(e)}/>
              </div>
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
              {/* Button */}
              <div className="relative top-8">
                <button className="font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-cyan-300 transition hover:bg-cyan-400" type="submit">Login</button>
              </div>
              <div className="relative text-center top-10">
                <a href="#" className="font-medium text-cyan-300 transition hover:text-cyan-400">Forgot your password ?</a> 
              </div>
                         
            </form>
            <p className="relative top-20 text-cyan-300 font-medium text-center text-md">-Or-</p> 
            {/* Button connect Wallet */}
            <div className="relative top-24"> 
                  <button className="absolute font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-orange-400 transition hover:bg-orange-500" 
                          type="submit" 
                          onClick={() => connectWallet()}>
                    Login with metaMask
                  </button>
                  <img src="/images/metamask.png" className="mt-2 absolute w-14"/>
                </div>
                {/* Button connect Google */}
                <div className="relative top-40"> 
                  <button 
                    className="absolute font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-gray-300 transition hover:bg-gray-300" 
                    type="submit" 
                    onClick={GoogleLogin}>
                      Login with Google
                  </button>
                  <img src="/images/google.png" className="m-3 absolute w-6"/>
              </div> 
          </div>
        </div>
      </div>
    </>
  )
}
