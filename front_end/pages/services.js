import Navbar from "@/components/Navbar";

const Services = () => {
    return ( 
        <div className="h-screen bg-gray-100">
          <Navbar/>
          <div className="relative top-32">
            {/* Title*/}
            <div className="text-center font-[Texturina]">
              <h5 className="text-gray-500 text-lg font-medium">What we do </h5>
              <h1 className="text-2xl font-bold drop-shadow "><span className="text-cyan-500">Our</span> Features & Services</h1>
            </div>
            {/* Cards */}
            <div className="flex justify-center text-center font-[Texturina]">
                <div className="flex snap-x snap-mandatory overflow-x-hidden gap-8 py-8">
                    {/* First card */}
                    <div className="snap-center bg-white shrink-0 w-80 p-8 rounded-3xl drop-shadow-xl">
                        <img src="/images/services/Process.png" className="w-28 h-20 mx-auto"/>
                        <h4 className="text-xl font-bold text-cyan-500">Report analysis</h4>
                        <p className="text-sm leading-7 my-3">Lorem ipsum dolor sit amet, consectetur adipiscing 
                        elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                        </p>
                        <button className="bg-cyan-500 py-2 px-8 rounded-full text-white font-semibold transition hover:drop-shadow-lg">See more</button>
                    </div>
                    {/* Second card */}
                    <div className="snap-center bg-white shrink-0 w-80 p-8 rounded-3xl drop-shadow-xl">
                        <img src="/images/services/data.png" className="w-32 h-20 mx-auto"/>
                        <h4 className="text-xl font-bold text-cyan-500">Business planing</h4>
                        <p className="text-sm leading-7 my-3">Lorem ipsum dolor sit amet, consectetur adipiscing 
                        elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                        </p>
                        <button className="bg-cyan-500 py-2 px-8 rounded-full text-white font-semibold hover:drop-shadow-lg">See more</button>
                    </div>
                    {/* Third card */}
                    <div className="snap-center bg-white shrink-0 w-80 p-8 rounded-3xl drop-shadow-xl">
                        <img src="/images/services/Social_dashboard.png" className="w-32 h-20 mx-auto"/>
                        <h4 className="text-xl font-bold text-cyan-500">Consulting</h4>
                        <p className="text-sm leading-7 my-3">Lorem ipsum dolor sit amet, consectetur adipiscing 
                        elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                        </p>
                        <button className="bg-cyan-500 py-2 px-8 rounded-full text-white font-semibold hover:drop-shadow-lg">See more</button>
                    </div>
                </div>
            </div>
          </div>
        </div>
     );
}
 
export default Services;