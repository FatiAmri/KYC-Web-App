import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-toastify";
import LOGO from "@/components/Logo";
import usePasswordToggle from "../../utils/usePasswordToggle";
//required for metamask
const { ethereum } = typeof window !== "undefined" ? window : {};
//required for google
import {GoogleAuthProvider, signInWithPopup} from 'firebase/auth';
import {auth} from '../../utils/firebase';

export default function Signup() {

  // show/hide password
   const [inputType, icon] = usePasswordToggle();

  const [inputs, setInputs]= useState({
    firstname: "",
    lastname: "",
    pseudoname: "",
    cin: "",
    email: "",
    phone: "",
    password: "",
    confirmpass: ""
  });

  const {firstname, lastname, pseudoname, cin, email, phone, password, confirmpass} = inputs;

  const onChange = e =>
    setInputs({ ...inputs, [e.target.name]: e.target.value });

  const router = useRouter();

  axios.defaults.withCredentials = true;
  const onSubmitForm = async e => {
    e.preventDefault();
    axios.post("http://localhost:4000/api/register", inputs)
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
        router.push('/authentication/confirmation')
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
    }).then(err => console.log(err))   
  }

//Register with MetaMask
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
      
        const Data = { walletName: accounts[0] };
        axios.post("http://localhost:4000/api/google/wallet", Data)
        .then(async (res) => {
            if(res.data.status === 200 ){
                toast.success(res.data.message);
                toast.info('Please add a password');
                  await router.push("/authentication/passwordForm");   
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

// Register with google
const googleProvider = new GoogleAuthProvider();
  const GoogleRegistering = async () =>{
      try{
          const result = await signInWithPopup(auth, googleProvider);
          const Data = { googleName: result.user.displayName, email: result.user.email };
          axios.post("http://localhost:4000/api/google/wallet", Data)
          .then(async (res) => {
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
                  toast.info('Please add a password', {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                    });
                    await router.push("/authentication/passwordForm");   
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

    return (
      <>
        <div className="flex items-center justify-center md:bg-cyan-200 h-screen w-screen">
          <div className="h-full hidden md:inline md:w-1/3">
            <LOGO/>
            <p className="mt-40 p-14 text-center text-4xl text-extrabold text-white">Find Best Services Here.</p>
          </div>
  
          <div className="container bg-white py-10 px-24 h-full w-full md:w-2/3 lg:rounded-tl-[48px]">
            <h2 className="text-3xl mb-4 font-bold">Create an account</h2>
            <p className="mb-3">Already have an account?<Link href="/authentication/login" className="font-medium text-cyan-300 hover:text-cyan-400"> Log In</Link></p>
            <form onSubmit={onSubmitForm}>
              <div className="grid grid-cols-2 gap-5">
                <div className="grid grid-cols-1">
                  <label className="mt-2 mb-1 relative block text-md font-normal text-gray-500">First name</label>
                  <input type="text" 
                        name="firstname"
                         placeholder="Enter your first name" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300" 
                         value={firstname}
                         onChange={e => onChange(e)}/>
                </div>
                <div className="grid grid-cols-1">
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Last name</p>
                  <input type="text" 
                         name="lastname"
                         placeholder="Enter your last name" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                         value={lastname}
                         onChange={e => onChange(e)}/>
                </div>
              </div>
  
              <div className="grid grid-cols-2 gap-5">
                <div className="grid grid-cols-1">
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Pseudo name</p>
                  <input type="text" 
                          name="pseudoname"
                         placeholder="Enter your pseudo name" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                         value={pseudoname}
                         onChange={e => onChange(e)}/>
                </div>
                <div className="grid grid-cols-1">
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Cin <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                  <input type="text" 
                         name="cin"
                         placeholder="Enter your cin" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                         value={cin}
                         onChange={e => onChange(e)}/>
                </div>
              </div>
  
              <div className="grid grid-cols-2 gap-5">
                <div className="grid grid-cols-1">
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Email <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                  <input type="email" 
                         name="email"
                         placeholder="Enter your email address" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                         value={email}
                         onChange={e => onChange(e)}/>
                </div>
                <div className="grid grid-cols-1">
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Phone number <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                  <input type="tel" 
                         name="phone"
                         placeholder="Enter your phone number" 
                         className="border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                         value={phone}
                         onChange={e => onChange(e)}/>              
                </div>
              </div>
  
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <p className="mt-2 mb-1 text-md font-normal text-gray-500">Password <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                  <div className="relative flex flex-col items-end justify-center">
                    {icon}
                    <input type={inputType}
                           name="password"
                           placeholder="Enter password" 
                           className="w-full border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                           value={password}
                           onChange={e => onChange(e)}/>
                  </div>
                </div>
  
                <div>
                  <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Confirm password <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                  <div className="relative flex flex-col items-end justify-center">
                    {icon}                  
                    <input type={inputType}
                           name="confirmpass"
                           placeholder="Confirm password" 
                           className="w-full border border-gray-400 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                           value={confirmpass}
                         onChange={e => onChange(e)}/>
                  </div>
                </div>
              </div>
              <p className="text-red-600 relative top-1 text-center">Password must be 8 characters long with one uppercase, one number, and one symbol.</p>
              {/* Button Create account */}
              <div className="text-center mt-4">
                <button className="w-1/2 bg-cyan-300 font-bold text-md py-2 rounded-md text-white transition hover:bg-cyan-400" 
                        type="submit">
                        Create account
                </button>
              </div>
            </form>
            <p className="relative top-1 text-cyan-300 font-medium text-center text-md">-Or-</p>
              <div className="flex gap-8 relative top-1">
                {/* Button connect Wallet */}
                <div className="relative w-1/2"> 
                  <button className="absolute font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-orange-400 transition hover:bg-orange-500" 
                          type="submit" 
                          onClick={() => connectWallet()}>
                    Register with metaMask
                  </button>
                  <img src="/images/metamask.png" className="mt-2 absolute w-14"/>
                </div>
                {/* Button connect Google */}
                <div className="relative w-1/2"> 
                  <button 
                    className="absolute font-medium text-lg text-center h-12 w-full p-2 rounded-lg text-white bg-gray-300 transition hover:bg-gray-300" 
                    type="submit" 
                    onClick={GoogleRegistering}>
                      Register with Google
                  </button>
                  <img src="/images/google.png" className="m-3 absolute w-6"/>
              </div> 
              </div>
          </div>
        </div>
      </>
    )
  }
  