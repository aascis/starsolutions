import { Button } from "@/components/ui/button";

export function HeroSection() {
  const handleGetStarted = () => {
    const element = document.getElementById("about");
    if (element) {
      const offsetTop = element.offsetTop - 64;
      window.scrollTo({
        top: offsetTop,
        behavior: "smooth",
      });
    }
  };

  return (
    <section id="home" className="min-h-screen gradient-bg relative overflow-hidden pt-24">
      {/* Geometric Shapes */}
      <div className="geometric-shape top-20 left-10 w-32 h-32 bg-white rounded-full floating-animation"></div>
      <div className="geometric-shape top-40 right-20 w-24 h-24 bg-yellow-400 rounded-lg transform rotate-45" style={{animationDelay: "-2s"}}></div>
      <div className="geometric-shape bottom-40 left-20 w-20 h-20 bg-teal-400 rounded-full floating-animation" style={{animationDelay: "-4s"}}></div>
      <div className="geometric-shape bottom-20 right-40 w-28 h-28 bg-white rounded-lg transform rotate-12 floating-animation" style={{animationDelay: "-1s"}}></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
          {/* Left Content */}
          <div className="text-white z-10 relative">
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="rainbow-text">CREATE YOUR</span><br />
              <span className="rainbow-text">SOFTWARE</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-8 opacity-90 leading-relaxed">
              Transform your ideas into powerful software solutions. We specialize in creating custom applications that drive business growth and innovation.
            </p>
            <Button
              onClick={handleGetStarted}
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
            >
              GET STARTED
            </Button>
          </div>
          
          {/* Right Content - Phone Mockup */}
          <div className="relative z-10 flex justify-center lg:justify-end">
            <div className="phone-mockup relative">
              {/* Phone Frame */}
              <div className="w-80 h-96 bg-gray-900 rounded-3xl p-2 shadow-2xl">
                <div className="w-full h-full bg-white rounded-2xl overflow-hidden relative">
                  {/* Phone Screen Content */}
                  <div className="h-full gradient-bg p-6 flex flex-col">
                    {/* Status Bar */}
                    <div className="flex justify-between items-center text-white text-sm mb-4">
                      <span>9:41</span>
                      <div className="flex space-x-1">
                        <div className="w-4 h-2 bg-white rounded-sm"></div>
                        <div className="w-1 h-2 bg-white rounded-sm"></div>
                        <div className="w-6 h-2 bg-white rounded-sm"></div>
                      </div>
                    </div>
                    
                    {/* App Interface */}
                    <div className="flex-1 space-y-4">
                      <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-8 h-8 bg-teal-400 rounded-full"></div>
                          <div className="flex-1">
                            <div className="h-2 bg-white/50 rounded mb-1"></div>
                            <div className="h-1 bg-white/30 rounded w-2/3"></div>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="h-12 bg-blue-400/30 rounded"></div>
                          <div className="h-12 bg-yellow-400/30 rounded"></div>
                          <div className="h-12 bg-orange-400/30 rounded"></div>
                        </div>
                      </div>
                      
                      <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4">
                        <div className="space-y-2">
                          <div className="h-3 bg-white/60 rounded"></div>
                          <div className="h-3 bg-white/40 rounded w-4/5"></div>
                          <div className="h-3 bg-white/50 rounded w-3/5"></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/20 backdrop-blur-md rounded-xl p-3 text-center">
                          <div className="w-8 h-8 bg-white/50 rounded-full mx-auto mb-2"></div>
                          <div className="h-1 bg-white/40 rounded"></div>
                        </div>
                        <div className="bg-white/20 backdrop-blur-md rounded-xl p-3 text-center">
                          <div className="w-8 h-8 bg-white/50 rounded-full mx-auto mb-2"></div>
                          <div className="h-1 bg-white/40 rounded"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Bottom Navigation */}
                    <div className="flex justify-around pt-4">
                      <div className="w-8 h-1 bg-white/60 rounded-full"></div>
                      <div className="w-8 h-1 bg-white rounded-full"></div>
                      <div className="w-8 h-1 bg-white/60 rounded-full"></div>
                      <div className="w-8 h-1 bg-white/60 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating UI Elements */}
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-yellow-400 rounded-2xl shadow-lg floating-animation flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="absolute -bottom-4 -left-4 w-14 h-14 bg-teal-400 rounded-full shadow-lg floating-animation flex items-center justify-center" style={{animationDelay: "-3s"}}>
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-3.22l.123.489.804.804A1 1 0 0111.78 18H8.22a1 1 0 01-.925-1.38l.804-.804L8.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
