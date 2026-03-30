import Link from "next/link";
import { useState } from "react";
import { AiOutlineMenu, AiOutlineClose } from 'react-icons/ai';
import { MdOutlineSettingsSuggest, MdOutlineNotificationsActive } from "react-icons/md";
import { useRouter } from 'next/router';
import useLogout from '../utils/logout';

const Navbar = () => {
    const router = useRouter();
    const { auth, logout } = useLogout();
    const [nav, setNav] = useState(false);

    const handleNav = () => {
        setNav(!nav);
    };

    return ( 
        <div className="fixed left-0 top-0 w-full z-10">
            <div className="container m-auto p-4 flex items-center justify-between">
                {/* LOGO */}
                <div className="lg:pl-8 text-center leading-none drop-shadow font-normal font-['Texturina']">
                    <p className="text-3xl inline m-0 leading-[normal] text-gray-100">KYC<br /></p>
                    <p className="text-sm inline m-0 leading-[normal] text-cyan-400">projects</p>
                </div>
                {/* Menu */}
                <ul className="hidden sm:flex">
                    <li className="p-4 text-lg transition hover:font-bold">
                        <Link href="/" passHref>
                            <div
                                className={`font-medium ${
                                router.pathname === "/"
                                    ? " duration-700 opacity-100 font-bold"
                                    : "opacity-40"
                                }`}
                            >
                                Home
                            </div>
                        </Link>
                    </li>
                    <li className="p-4 text-lg transition hover:font-bold">
                        <Link href="/about" passHref>
                            <div
                                className={`font-medium ${
                                router.pathname === "/about"
                                    ? " duration-700 opacity-100 font-bold"
                                    : "opacity-40"
                                }`}
                            >
                                About
                            </div>
                        </Link>
                    </li>
                    <li className="p-4 text-lg transition hover:font-bold">
                        <Link href="/services" passHref>
                            <div
                                className={`font-medium ${
                                router.pathname === "/services"
                                    ? " duration-700 opacity-100 font-bold"
                                    : "opacity-40"
                                }`}
                            >
                                Services
                            </div>
                        </Link>
                    </li>
                    <li className="p-4 text-lg transition hover:font-bold">
                        <Link href="/contact" passHref>
                            <div
                                className={`font-medium ${
                                router.pathname === "/contact"
                                    ? " duration-700 opacity-100 font-bold"
                                    : "opacity-40"
                                }`}
                            >
                                Contact
                            </div>
                        </Link>
                    </li>
                    {/* Conditionally render the Signup and Login buttons */}
                    {auth ? (
                        <>
                        <li className="p-4 pr-0">
                        <MdOutlineSettingsSuggest size="26"/>
                        </li>
                        <li className="p-4 pr-2">
                        <MdOutlineNotificationsActive size="26"/>
                        </li>
                        <li className="py-2 p-4">
                            <Link href="/profile">
                            <img src="/images/profile/man.png" className='w-10 h-10 object-cover rounded-full ring-2 ring-cyan-400'/>
                            </Link>    
                        </li>
                        </>
                    ) : (
                        <>
                    <li className="pl-6 py-2">
                        <Link href="/authentication/signup"><button className="w-28 font-bold text-md text-center p-2 rounded-full shadow-md text-white bg-cyan-400 transition hover:bg-cyan-500" type="submit">Signup free</button></Link>
                    </li>
                    <li className="py-2 p-4">
                    <Link href="/authentication/login"><button className="w-28 font-bold text-md text-center p-2 rounded-full shadow-md text-gray-500  bg-white transition hover:bg-cyan-500 hover:text-white" type="submit">Login</button></Link>
                    </li>
                    </> )}
                </ul>

                {/* Mobile Button*/}
                <div onClick={handleNav} className="block sm:hidden z-10">
                    {nav ? <AiOutlineClose size={24} color="white"/> : <AiOutlineMenu size={24}/> }  
                </div>
                {/* Mobile Menu*/}
                <div
                    className={
                        nav
                        ? 'sm:hidden absolute top-0 left-0 right-0 bottom-0 flex justify-center items-center w-full h-screen text-center bg-cyan-400 text-white ease-in duration-300'
                        : 'sm:hidden absolute top-0 left-[-100%] right-0 bottom-0 flex justify-center items-center w-full h-screen text-center bg-cyan-400 text-white ease-in duration-300 '
                    }
                >
                    <ul>
                        <li onClick={handleNav} className="p-4 text-2xl hover:font-bold">
                            <Link href='/'>Home</Link>
                        </li>    
                        <li onClick={handleNav} className="p-4 text-2xl hover:font-bold">
                            <Link href='/about'>About</Link>
                        </li>   
                        <li onClick={handleNav} className="p-4 text-2xl hover:font-bold">
                            <Link href='/services'>Services</Link>
                        </li>
                        <li onClick={handleNav} className="p-4 text-2xl hover:font-bold">
                            <Link href='/contact'>Contact</Link>
                        </li>
                        {auth ? (
                        <>
                        </>
                        ) : (
                            <>
                        <li className="py-2">
                            <Link href="/authentication/signup"><button className="w-28 font-bold text-md text-center p-2 rounded-full shadow-md text-white bg-cyan-400 transition hover:bg-cyan-500" type="submit">Signup free</button></Link>
                        </li>
                        <li className="p-4">
                        <Link href="/authentication/login"><button className="w-28 font-bold text-md text-center p-2 rounded-full shadow-md text-gray-500  bg-white transition hover:bg-cyan-500 hover:text-white" type="submit">Login</button></Link>
                        </li>
                        </> )}
                    </ul>
                </div>
            </div>
        </div>
     );
}
 
export default Navbar;