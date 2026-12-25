

export function Footer({ onLoginClick, onNavigate }: { onLoginClick?: (role?: string) => void, onNavigate?: (tab: string) => void }) {
  return (
    <footer className="w-full bg-[#000D00] border-t border-white/5 py-10 px-8">
      <div className="max-w-screen-xl mx-auto flex flex-col md:flex-row justify-between gap-10">
        
        {/* Left */}
        <div className="flex flex-col md:w-1/3">
          <div className="flex items-center mb-4">
            <img src="/logos/Farmily.png" alt="Farmily" className="h-10 object-contain drop-shadow-md brightness-0 invert" />
          </div>
          <p className="font-jakarta text-xs text-white/30 mt-2">Built at Vardhaman College of Engineering, Hyderabad.</p>
          <p className="font-jakarta text-xs text-white/30 mt-1">© 2026 Farmily. All rights reserved.</p>
        </div>

        {/* Center */}
        <div className="flex flex-col gap-2 md:w-1/3 md:items-center">
          <button onClick={() => onLoginClick?.('farmer')} className="font-jakarta text-sm text-white/40 hover:text-white transition-colors bg-transparent border-none text-left p-0">For Farmers</button>
          <button onClick={() => onLoginClick?.('buyer')} className="font-jakarta text-sm text-white/40 hover:text-white transition-colors bg-transparent border-none text-left p-0">For Buyers</button>
          <button onClick={() => onNavigate?.('connect')} className="font-jakarta text-sm text-white/40 hover:text-white transition-colors bg-transparent border-none text-left p-0">Farmily Connect</button>
          <button onClick={() => onNavigate?.('learn')} className="font-jakarta text-sm text-white/40 hover:text-white transition-colors bg-transparent border-none text-left p-0">Learn</button>
          <button onClick={() => onNavigate?.('support')} className="font-jakarta text-sm text-white/40 hover:text-white transition-colors bg-transparent border-none text-left p-0">Support</button>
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
