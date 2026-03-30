import { AiFillAlert } from 'react-icons/ai';
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-toastify";

const Edit = () => {
    const router = useRouter();

    const [values, setValues] = useState({
        firstname: '',
        lastname: '',
        cin: '',
        email: '',
        phone: ''
    })

    const handleInputChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
    };

    axios.defaults.withCredentials = true;
    useEffect(() => {
        try {
            axios.get("http://localhost:4000/api/user", {
            }).then((response) => {
                setValues({
                    ...values,
                    firstname: response.data[0].firstname,
                    lastname: response.data[0].lastname,
                    cin: response.data[0].cin,
                    email: response.data[0].email,
                    phone: response.data[0].phone
                });
            });
        } catch (e) {
            console.error(e)
        }
    }, []);

    const updateUser = async () => {
        try {
            const res = await axios.put("http://localhost:4000/api/update", values);
            if (res.data.status === 200) {
                toast.success(res.data.message, {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "light",
                });
                router.push('/validation/cardocr')               
            } else {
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
        } catch (err) {
            console.log(err);
        }
    };


    return (
        <>
            <div className='pl-16 lg:pl-64 transition-all relative top-14'>
                <div className='pt- pl-4'>
                    {/* Warning */}
                    <div className="flex bg-red-200 text-lg ml-12 mb-8 text-center text-red-600 font-semibold rounded-lg w-[600px] h-[70px]">
                        <span className="pl-2 py-2"><AiFillAlert size='50' /></span>
                        <p className="p-2 pr-4">After any modification you're going to do, you should repeat the validation process.</p>
                    </div>
                    <span className="pl-10 text-lg text-gray-500">Update your personal details:</span>
                    {/* Form For personal details  */}
                    <div className="pt-2 h-64 w-[600px] mx-10 bg-white opacity-70">
                        {/* First Name & Last Name */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid grid-cols-1">
                                <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">First name</p>
                                <input type="text" id="firstname" name="firstname" placeholder="Enter your first name" autoComplete='off' className="border border-gray-400 bg-gray-100 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                                    value={values.firstname || ""} onChange={e => handleInputChange(e)} />
                            </div>
                            <div className="grid grid-cols-1">
                                <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Last name</p>
                                <input type="text" name="lastname" placeholder="Enter your last name" className="border border-gray-400 bg-gray-100 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                                    value={values.lastname || ""} onChange={e => handleInputChange(e)} />
                            </div>

                        </div>
                        {/* Pseudo name & Cin */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid grid-cols-1">
                                <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Email <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                                <input type="email" name="email" placeholder="Enter your email address" className="border border-gray-400 bg-gray-100 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                                    value={values.email || ""} onChange={e => handleInputChange(e)} />
                            </div>
                            <div className="grid grid-cols-1">
                                <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Cin <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                                <input type="text" name="cin" placeholder="Enter your cin" className="border border-gray-400 bg-gray-100 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                                    value={values.cin || ""} onChange={e => handleInputChange(e)} />
                            </div>
                        </div>
                        {/* Email & Phone */}
                        <div className="grid grid-cols-2 gap-5">
                            <div className="grid grid-cols-1">
                                <p className="mt-2 mb-1 relative block text-md font-normal text-gray-500">Phone number <span className="text-red-600 inline-flex items-baseline"> *</span></p>
                                <input type="tel" name="phone" placeholder="Enter your phone number" className="border border-gray-400 bg-gray-100 p-2 pr-8 rounded-lg outline-none transition focus:ring-2 focus:ring-cyan-300"
                                    value={values.phone || ""} onChange={e => handleInputChange(e)} />
                            </div>
                        </div>
                        {/* Buttons */}
                        <div className="relative flex items-center justify-center top-8">
                            <button onClick={() => updateUser()} className="flex items-center justify-center w-[300px] h-10 font-semibold text-xl rounded-lg border border-cyan-400 transition text-white bg-cyan-400"
                            type='button'
                            >save</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Edit;