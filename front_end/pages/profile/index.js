import Sidebar from "@/components/Sidebar";
import {BsFillCameraFill} from "react-icons/bs";
import {useEffect, useState} from "react";
import axios from "axios";
import Drop from "@/components/Drop";

const profile = () => {
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');

    const [auth, setAuth] = useState(false);
  
    axios.defaults.withCredentials = true;
    useEffect(() => {
      
        try {
            axios.get("http://localhost:4000/api/user", {
            }).then((response) => {    

                setFirstname(response.data[0].firstname);
                setLastname(response.data[0].lastname);
                setEmail(response.data[0].email);
                //localStorage.setItem("pseudoname", response.data[0].pseudoname);
            });
            setAuth(true);
            localStorage.setItem("auth", auth);
        } catch (e) {
            setAuth(false);
        }
      
    }, [auth]);
    return ( 
        
        <div>
        <Sidebar/>
        <div className='pl-16 lg:pl-64 transition-all'>
            <div className='p-4'>
                {/* Photos de profile*/}
                <div>
                    <div className='relative'>
                        <img src='/images/profile/profile.jpg' className='w-full h-60 object-cover rounded-tl-[68px] rounded-lg'/>
                        <span className='absolute bottom-4 right-4 w-8 h-8 rounded-full bg-white/50 hover:bg-white flex items-center justify-center'><BsFillCameraFill /></span>
                    </div>
                    <Drop/>
                    <div className='mx-28 md:mx-36'>
                        <h2 className='text-lg lg:text-xl font-semibold'>{firstname} {lastname}</h2>
                        <p className='text-sm lg:text-md'>{email}</p>
                    </div>
                </div>
                {/* User Introduction*/}
                <div className='relative top-8 mx-7'>
                    <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Aliquam ab quas exercitationem cumque error praesentium laudantium reprehenderit facilis quibusdam at consequuntur est, ullam doloremque vitae quam iusto saepe? Repellat, praesentium!</p>
                </div>
            </div>
        </div>
        
        </div>
     );
}
 
export default profile;