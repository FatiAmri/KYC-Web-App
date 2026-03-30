import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import {BiEditAlt} from 'react-icons/bi';
import { VscVerifiedFilled } from "react-icons/vsc";
import { AiFillAlert } from "react-icons/ai";
import {useEffect, useState} from "react";
import axios from "axios";
import { fetchValidationData } from "../../utils/validationUtils";

const Informations = () => {
    const [values, setValues] = useState({
        firstname: '',
        lastname: '',
        cin: '',
        email: '',
        phone: ''
    }) 
    const [auth, setAuth] = useState(false);

    const [firstnameValid, setFirstnameValid] = useState(true);
    const [lastnameValid, setLastnameValid] = useState(true);
    const [cinValid, setCinValid] = useState(true);
    const [faceMatched, setFaceMatched] = useState(true);

    axios.defaults.withCredentials = true;
    useEffect(() => {     
        try {
            axios.get("http://localhost:4000/api/user", {
            }).then((response) => {    
                setValues({...values, 
                    firstname: response.data[0].firstname, 
                    lastname: response.data[0].lastname, 
                    cin: response.data[0].cin, 
                    email: response.data[0].email, 
                    phone: response.data[0].phone});
            });
            setAuth(true);
        } catch (e) {
            //setMessage('You are not logged in');
            setAuth(false);
        }     
    }, []);

    useEffect(() => {
        const fetchValidation = async () => {
          const validationData = await fetchValidationData();
          if (validationData) {
            setFirstnameValid(validationData.firstnameValid);
            setLastnameValid(validationData.lastnameValid);
            setCinValid(validationData.cinValid);
            setFaceMatched(validationData.faceMatched);
          }
        };
    
        fetchValidation();
      }, []);

    return ( 
        <div>
            <Sidebar/>
            <div className="relative flex flex-col mt-10 ml-3 md:ml-8 pl-16 lg:pl-64 transition-all justify-center">
                {/* Warning */}
                {firstnameValid && lastnameValid && cinValid && faceMatched ? (      
                    <div className="flex justify-center items-center mx-auto bg-gray-100 text-lg mb-2 text-center text-green-600 font-semibold rounded-lg w-[800px] h-[100px]">
                        <span className="pl-2 py-2"><VscVerifiedFilled size='50'/></span>
                        <p className="p-2 pr-4">YOU HAVE PASSED THE VALIDATION PROCESS SUCCESSFULLY.</p>
                    </div>
                ) : (
                    <div className="flex justify-center items-center mx-auto bg-gray-100 text-lg mb-2 text-center text-red-600 font-semibold rounded-lg w-[800px] h-[100px]">
                        <span className="pl-2 py-2"><AiFillAlert size='50'/></span>
                        <p className="p-2 pr-4">YOU HAVE FAILED THE VALIDATION PROCESS.</p>
                    </div>
                )}
                <h1 className="p-4 font-semibold text-lg">My personal details :</h1>

                {/*Informations Table*/}
                <div className="p-4">
                    {/*Full name and Cin*/}
                    <div className="grid grid-cols-2 gap-20">
                        <div className="grid grid-cols-1">
                            <label className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Full name</label>
                            <div className="h-14 border bg-gray-100 border-gray-400 p-3 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"> 
                                {values.firstname} {values.lastname}
                            </div>
                        </div>
                        <div className="grid grid-cols-1">
                            <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Cin</p>
                            <div className="h-14 bg-gray-100 border border-gray-400 p-3 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300">
                                {values.cin}
                            </div>
                        </div>
                    </div>
  
                    {/*Email and phone*/}
                    <div className="grid grid-cols-2 gap-20">
                        <div className="grid grid-cols-1">
                            <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Email</p>
                            <div className="h-14 bg-gray-100 border border-gray-400 p-3 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300">
                                {values.email}
                            </div>
                        </div>
                        <div className="grid grid-cols-1">
                            <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Phone <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                            <div className="h-14 bg-gray-100 border border-gray-400 p-3 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300">
                                {values.phone}
                            </div>
                        </div>
                    </div> 
                </div>
                
                {/* Edit Button */}
                <Link href='/profile/edit'>
                    <button className="flex items-center justify-center bg-cyan-400 w-28 h-10 m-4 rounded-lg font-bold text-white">
                        Edite
                        <span className="pl-2"><BiEditAlt size='22'/></span>
                    </button>
                </Link>
            </div>
        </div>
     );
}
 
export default Informations;