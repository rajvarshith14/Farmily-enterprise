export function FinalCTA({ onLoginClick }: { onLoginClick?: (role?: string) => void }) {
  return (
    <section 
      className="w-full py-32 px-6 relative flex flex-col items-center text-center"
      style={{ background: 'radial-gradient(ellipse at center, #1B5E20 0%, #000D00 70%)' }}
    >
      <h2 className="font-playfair text-5xl md:text-6xl text-white font-normal leading-tight">
        Your farm deserves<br />
        <span className="bg-gradient-to-r from-[#F9A825] to-[#FFF176] bg-clip-text text-transparent">fair value.</span>
      </h2>
      <p className="font-jakarta text-lg text-white/50 mt-6 max-w-lg mx-auto">
        Join thousands of farmers already selling directly, earning more, and farming smarter with Farmily.
      </p>
      
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button onClick={() => onLoginClick?.('farmer')} className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full px-14 py-5 text-base font-semibold shadow-[0_0_50px_rgba(46,125,50,0.6)] hover:shadow-[0_0_80px_rgba(46,125,50,0.9)] transition-all duration-300 hover:scale-105">
          Register as Farmer — Free
        </button>
        <button onClick={() => onLoginClick?.()} className="liquid-glass rounded-full px-14 py-5 text-base text-white hover:scale-105 transition-all duration-300">
          Explore the Platform
        </button>
      </div>
    </section>
  );
}
