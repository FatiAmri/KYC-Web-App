import Sidebar from "@/components/Sidebar";
import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BsCheckCircle, BsXCircle, BsExclamationCircle, BsFillExclamationTriangleFill, BsCheckAll } from "react-icons/bs";
import { fetchValidationData } from "../../utils/validationUtils";

const Notification = () => {
  const [firstnameValid, setFirstnameValid] = useState(true);
  const [lastnameValid, setLastnameValid] = useState(true);
  const [cinValid, setCinValid] = useState(true);
  const [faceMatched, setFaceMatched] = useState(true);
  const [message, setMessage] = useState('');

  const [activeTab, setActiveTab] = useState('all');

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  useEffect(() => {
    const fetchValidation = async () => {
      const validationData = await fetchValidationData();
      // console.log(validationData);
      if (validationData) {
        setFirstnameValid(validationData.firstnameValid);
        setLastnameValid(validationData.lastnameValid);
        setCinValid(validationData.cinValid);
        setFaceMatched(validationData.faceMatched);
        setMessage(validationData.message);
      }
    };
    fetchValidation();
  }, []);

  return (
    <div>
      <Sidebar />
      <div className="m-3 md:ml-8 pl-16 lg:pl-64 py-8">
        <div className="flex justify-between">
          <h2 className="text-2xl mb-4 font-bold">Notifications </h2>
          <div className="flex items-center drop-shadow-sm">
            <BsCheckAll size="24" className="text-cyan-400 mt-1" />
            <p className="text-cyan-400 font-semibold mr-8 ml-1">Mark all as read</p>
          </div>
        </div>
        <div className="flex items-center mt-2">
          <BsFillExclamationTriangleFill size="20" className="text-yellow-500 mb-3" />
          <p className="mb-3 ml-3 font-semibold">You have <span className="text-cyan-400 font-bold">notifications</span> that need your attention, Take action Now !</p>
        </div>
        <div className="flex items-center py-4 gap-8 font-semibold">
          <span
            className={`cursor-pointer ${activeTab === 'all' ? 'px-3 py-2 rounded-xl drop-shadow-md bg-cyan-400 text-white' : 'text-black'
              }`}
            onClick={() => handleTabClick('all')}
          >
            All notifications</span>

          <span
            className={`cursor-pointer ${activeTab === 'cin' ? 'px-3 py-2 rounded-xl drop-shadow-md bg-cyan-400 text-white' : 'text-black'
              }`}
            onClick={() => handleTabClick('cin')}
          >
            CIN validation </span>

          <span
            className={`cursor-pointer ${activeTab === 'face' ? 'px-3 py-2 rounded-xl drop-shadow-md bg-cyan-400 text-white' : 'text-black'
              }`}
            onClick={() => handleTabClick('face')}
          >
            Face matching </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 snap-x snap-mandatory m-3 md:ml-8 pl-16 lg:pl-64">
        {/* CIN validation section */}
        {(activeTab === 'cin' || activeTab === 'all') && firstnameValid != null && lastnameValid != null && cinValid != null ? (
          (firstnameValid && lastnameValid && cinValid) ? (
            <div className="snap-center shrink-0 bg-green-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
              <BsCheckCircle className="w-16 h-20 mx-auto text-green-500" />
              <h4 className="text-xl font-semibold text-black mt-6">Success!</h4>
              <p className="text-sm leading-7 my-4">You have successfully passed the <span className="font-bold">CIN validation </span>process.</p>
              <button className="bg-green-500 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Continue</button>
            </div>
          ) : (
            <div className="snap-center shrink-0 bg-red-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
              <BsXCircle className="w-16 h-20 mx-auto text-red-500" />
              <h4 className="text-xl font-semibold text-black mt-6">Error!</h4>
              <p className="text-sm leading-7 my-4">{message}.</p>
              <Link href="/validation/cardocr">
                <button className="bg-red-500 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Try again</button>
              </Link>
            </div>
          )
        ) : null}

        {/* Face validation section */}
        {(activeTab === 'face' || activeTab === 'all') && faceMatched !== null ? (
          faceMatched ? (
            <div className="snap-center shrink-0 bg-green-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
              <BsCheckCircle className="w-16 h-20 mx-auto text-green-500" />
              <h4 className="text-xl font-semibold text-black mt-6">Success!</h4>
              <p className="text-sm leading-7 my-4">You have successfully passed the <span className="font-bold">face matching </span>process.</p>
              <button className="bg-green-500 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Continue</button>
            </div>
          ) : (
            <div className="snap-center shrink-0 bg-red-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
              <BsXCircle className="w-16 h-20 mx-auto text-red-500" />
              <h4 className="text-xl font-semibold text-black mt-6">Error!</h4>
              <p className="text-sm leading-7 my-4">The face matching process is failed.</p>
              <Link href="/validation/cardocr">
                <button className="bg-red-500 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Try again</button>
              </Link>
            </div>
          )
        ) : null}

        {/* CIN validation neglected warning section */}
        {(activeTab === 'cin' || activeTab === 'all') && cinValid === null && (
          <div className="snap-center shrink-0 bg-yellow-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
            <BsExclamationCircle className="w-16 h-20 mx-auto text-yellow-300" />
            <h4 className="text-xl font-semibold text-black mt-6">Warning!</h4>
            <p className="text-sm leading-7 my-4">You neglected the <span className="font-bold">CIN validation </span>process.</p>
            <Link href="/validation/cardocr">
              <button className="bg-yellow-300 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Try again</button>
            </Link>
          </div>
        )}

        {/* Face matching neglected warning section */}
        {(activeTab === 'face' || activeTab === 'all') && faceMatched === null && (
          <div className="snap-center shrink-0 bg-yellow-50 w-80 p-8 rounded-3xl drop-shadow-xl text-center">
            <BsExclamationCircle className="w-16 h-20 mx-auto text-yellow-300" />
            <h4 className="text-xl font-semibold text-black mt-6">Warning!</h4>
            <p className="text-sm leading-7 my-4">You neglected the <span className="font-bold">face matching </span>process.</p>
            <Link href="/validation/faceMatcher">
              <button className="bg-yellow-300 py-3 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">Try again</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notification;
