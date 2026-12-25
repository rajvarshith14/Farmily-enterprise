import { motion } from 'framer-motion';

export function Hero({ onLoginClick }: { onLoginClick?: (role?: string) => void }) {
  return (
    <section className="flex-1 flex flex-col items-center justify-center text-center px-6 relative z-40 pb-20">
      
      {/* Pill Label */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7 }}
        className="rounded-full border border-white/20 bg-white/5 backdrop-blur-sm px-4 py-1.5 text-xs tracking-[0.2em] uppercase text-green-300 font-medium mb-8"
      >
        India's Farmer-First Digital Ecosystem
      </motion.div>

      {/* Main Headline */}
      <h1 className="flex flex-col items-center font-playfair text-5xl sm:text-7xl md:text-[7rem] lg:text-[9rem] font-normal leading-none tracking-tight">
        <motion.span
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.9, ease: "easeOut" }}
          className="text-white"
        >
          Grow More.
        </motion.span>
        
        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="w-20 h-[1px] bg-white/20 my-4 md:my-6 origin-center"
        />

        <motion.span
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.9, ease: "easeOut" }}
          className="bg-gradient-to-r from-[#F9A825] to-[#FFF176] bg-clip-text text-transparent font-semibold"
        >
          Earn Fair.
        </motion.span>
        
        <motion.span
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.9, ease: "easeOut" }}
          className="text-white/70"
        >
          Sell Direct.
        </motion.span>
      </h1>

      {/* Subheading */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 1 }}
        className="font-jakarta text-lg sm:text-xl max-w-2xl mx-auto text-white/55 leading-relaxed mt-8"
      >
        No middlemen. No information gaps. No unfair prices. Just farmers and buyers — connected directly, powered by AI, supported in 13 Indian languages.
      </motion.p>

      {/* CTA Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="mt-14 flex gap-5 justify-center flex-wrap"
      >
        <button onClick={() => onLoginClick?.('farmer')} className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full px-12 py-5 text-base font-semibold tracking-wide shadow-[0_0_40px_rgba(46,125,50,0.5)] hover:shadow-[0_0_60px_rgba(46,125,50,0.8)] transition-all duration-300 hover:scale-105">
          Start as a Farmer — Free
        </button>
        <button onClick={() => onLoginClick?.('buyer')} className="bg-[#F97316] hover:bg-[#EA580C] text-white rounded-full px-12 py-5 text-base font-semibold tracking-wide shadow-[0_0_40px_rgba(249,115,22,0.5)] hover:shadow-[0_0_60px_rgba(249,115,22,0.8)] transition-all duration-300 hover:scale-105">
          Start as a Buyer
        </button>
      </motion.div>
    </section>
  );
}
