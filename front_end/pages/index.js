import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Navbar/>
      <div className="h-screen bg-gray-100">
            <div className="container mx-auto md:p-8 flex flex-wrap justify-center lg:justify-between">
              <div className="pt-32">
                  <h1 className="text-[60px] font-bold text-center"><span className="text-cyan-500 ">Find the best</span><br/>services here</h1>
                  <p className="text-xl font-semibold text-center">KYC project makes your life easier than before</p>
                  <div className="pt-6 flex justify-center">
                      <div className="relative flex items-center justify-end">
                      <Link href="/authentication/login"><button className="w-48 h-14 font-bold text-xl text-left pl-6 p-2 rounded-full shadow-md text-white  bg-cyan-400 transition hover:bg-cyan-500" type="submit">Get started</button></Link>
                          <Link href="/authentication/login" className="absolute"><svg className="stroke-current text-white w-8 mt-1 mr-3 transition hover:bg-slate-200 rounded-full" fill="none" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5"></path>
                          </svg></Link>
                      </div>
                  </div>
              </div>
              <div className="hidden lg:mt-16 lg:flex lg:justify-between">
                  <img src="/images/homeimg.png"/>
              </div>
            </div>
        </div>
    </>
  )
}
