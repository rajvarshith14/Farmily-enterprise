import { Sun } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-[#000D00] border-t border-white/5 py-10 px-8">
      <div className="max-w-screen-xl mx-auto flex flex-col md:flex-row justify-between gap-10">
        
        {/* Left */}
        <div className="flex flex-col md:w-1/3">
          <div className="flex items-center gap-2 mb-4">
            <Sun className="w-6 h-6 text-[#F9A825]" />
            <span className="font-playfair text-xl text-white">Farmily</span>
          </div>
          <p className="font-jakarta text-xs text-white/30 mt-2">Built at Vardhaman College of Engineering, Hyderabad.</p>
          <p className="font-jakarta text-xs text-white/30 mt-1">© 2026 Farmily. All rights reserved.</p>
        </div>

        {/* Center */}
        <div className="flex flex-col gap-2 md:w-1/3 md:items-center">
          <a href="#" className="font-jakarta text-sm text-white/40 hover:text-white transition-colors">For Farmers</a>
          <a href="#" className="font-jakarta text-sm text-white/40 hover:text-white transition-colors">For Buyers</a>
          <a href="#" className="font-jakarta text-sm text-white/40 hover:text-white transition-colors">Farmily Connect</a>
          <a href="#" className="font-jakarta text-sm text-white/40 hover:text-white transition-colors">Learn</a>
          <a href="#" className="font-jakarta text-sm text-white/40 hover:text-white transition-colors">Support</a>
        </div>

        {/* Right */}
        <div className="flex flex-col md:w-1/3 md:text-right">
          <p className="font-jakarta text-xs text-white/30 leading-relaxed">
            Powered by Google Gemini AI, Groq, OpenWeatherMap, data.gov.in Mandi API, and Google Translate. Built with MERN Stack.
          </p>
        </div>

      </div>
    </footer>
  );
}
