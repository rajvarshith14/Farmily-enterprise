import React from 'react';

const items = [
  "MERN Stack", "Google Gemini AI", "OpenWeatherMap", "data.gov.in Mandi API", "Google Translate", "Groq AI"
];

export function TrustStrip() {
  return (
    <div className="w-full bg-white/[0.03] py-8 overflow-hidden flex relative group">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .group:hover .animate-marquee {
          animation-play-state: paused;
        }
      `}</style>
      <div className="flex items-center whitespace-nowrap animate-marquee">
        {/* Double the items to create a seamless loop */}
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <React.Fragment key={i}>
            <span className="font-jakarta text-sm tracking-widest uppercase text-white/40 mx-6">
              {item}
            </span>
            <span className="w-1 h-1 rounded-full bg-white/20 my-auto" />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
