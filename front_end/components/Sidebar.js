import {FaUserCircle} from "react-icons/fa";
import {BsFolderFill} from "react-icons/bs";
import {MdSpaceDashboard, MdDevicesOther, MdVerified, MdNotificationsActive} from "react-icons/md";
import {RiCustomerService2Line, RiLogoutCircleLine, RiAlertFill} from "react-icons/ri";
import classNames from "classnames";
import Link from "next/link";
import { useRouter } from 'next/router';
import useLogout from '../utils/logout';
import { useEffect, useState } from "react";
import axios from "axios"
import { fetchValidationData } from "../utils/validationUtils";

const Sidebar = () => {
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');

    const [firstnameValid, setFirstnameValid] = useState(true);
    const [lastnameValid, setLastnameValid] = useState(true);
    const [cinValid, setCinValid] = useState(true);
    const [faceMatched, setFaceMatched] = useState(true);

    const router = useRouter();

    const { logout } = useLogout();

    const menu = classNames(
        "flex items-center gap-4 py-2 pl-3 pr-4 hover:bg-cyan-50 font-bold cursor-pointer hover:font-bold border-l-4 hover:border-cyan-500"
    );

    const sidebar = classNames(
        "fixed top-0 w-16 overflow-hidden left-0 lg:w-64 bg-white border-r border-gray-200 bottom-0"
    );

    axios.defaults.withCredentials = true;
    useEffect(() => {
      
        try {
            axios.get("http://localhost:4000/api/user", {
            }).then((response) => {    

                setFirstname(response.data[0].firstname);
                setLastname(response.data[0].lastname);
    
            });
           
        } catch (e) {
            console.error(e)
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
            {/* Sidebar */}
            <div className={sidebar}>
                <div className="p-4 py-12 flex items-center gap-4">
                    <Link href="/"><img src="/images/profile/man.png" className="w-16 aspect-square object-cover rounded"/></Link>
                    <div className='whitespace-nowrap hidden lg:inline-block'>
                        <h3 className="text-lg font-semibold mb-1">{firstname} {lastname}</h3>
                        {firstnameValid && lastnameValid && cinValid && faceMatched ? (
                            <div className="flex items-center justify-center py-1 px-2 rounded-lg bg-green-500 text-white text-md font-medium">
                                Validated
                                <span className="pl-2"><MdVerified size='22'/></span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center py-1 px-2 rounded-lg bg-red-500 text-white text-md font-medium">
                                Invalidated
                                <span className="pl-2"><RiAlertFill size='22'/></span>
                            </div>)
                        }

                    </div>
                </div>
                {/* Menu */}
                <div className="py-4">
                    <span className="text-sm text-gray-500 uppercase ml-4 inline-block mb-2">Menu</span>
                    <ul>
                        <Link href="/profile" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile"
                                    ? "bg-cyan-50 font-bold border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                                <span className='px-1'><MdSpaceDashboard size="24"/></span>
                                Dashboard
                            </li>
                        </Link>
                        
                        <Link href="/profile/Informations" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile/Informations"
                                    ? "bg-cyan-50 font-bold border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                                <span className='px-1'><FaUserCircle size="24"/></span>
                                Profile
                            </li>
                        </Link>
                        
                        <Link href="/profile/files" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile/files"
                                    ? "bg-cyan-50 font-bold border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                                <span className='px-1'><BsFolderFill size="24"/></span>
                                Files   
                            </li>
                        </Link>
                        
                        <Link href="/profile/services" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile/services"
                                    ? "bg-cyan-50 border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                                <span className='px-1'><RiCustomerService2Line size="24"/></span>
                                Services
                            </li>
                        </Link>
                        
                        
                        <Link href="/profile/devices" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile/devices"
                                    ? "bg-cyan-50 border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                            <span className='px-1'><MdDevicesOther size="24"/></span>
                            Devices
                            </li>
                        </Link>
                        
                        <Link href="/profile/notification" passHref>
                            <li className={`${menu} ${
                                router.pathname === "/profile/notification"
                                    ? "bg-cyan-50 border-l-4 border-cyan-500"
                                    : ""
                                }`}>
                            <span className='px-1'><MdNotificationsActive size="24"/></span>
                            Notifications
                            </li>
                        </Link>

                        <li onClick={logout}>
                            <Link href="/" className={menu}>
                            <span className='px-1'><RiLogoutCircleLine size="24"/></span>
                            Log out
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
 
export default Sidebar;