import { motion } from 'framer-motion';

export function AboutVideoSection() {
  return (
    <section className="relative min-h-screen w-full flex items-center justify-center py-32 overflow-hidden">
      {/* Background Image with Parallax & Gradient Overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2532&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed', // Creates a nice parallax effect as you scroll
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 100%)'
        }}
      >
        {/* Gradient to blend smoothly into the dark section below */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/60 to-[#000D00]" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="font-playfair text-4xl md:text-5xl lg:text-6xl text-white mb-6">
            See How Farmily Works
          </h2>
          <p className="font-jakarta text-white/60 max-w-2xl mx-auto text-lg">
            Watch how our platform connects farmers directly with buyers, ensuring fair prices and transparent transactions.
          </p>
        </motion.div>
        
        {/* Phone Mockup (Landscape) */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative w-[340px] h-[191px] md:w-[720px] md:h-[405px] lg:w-[880px] lg:h-[495px] rounded-[2rem] md:rounded-[3rem] border-[8px] border-zinc-900 bg-black shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/10"
        >
          {/* Phone Notch (Rotated to the left) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-7 bg-zinc-900 rounded-r-3xl h-32 md:h-40 z-20 flex flex-col justify-center items-center gap-2">
            <div className="w-1.5 h-12 bg-black/50 rounded-full" />
            <div className="w-2 h-2 bg-black/50 rounded-full" />
          </div>
          
          {/* Video Placeholder Container */}
          <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center group cursor-pointer overflow-hidden">
            {/* Thumbnail Image */}
            <img 
              src="https://images.unsplash.com/photo-1592982537447-6f2a6a0c6c1b?q=80&w=1920&auto=format&fit=crop" 
              alt="Video Thumbnail" 
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity duration-700 group-hover:scale-105"
            />
            
            {/* Play Button */}
            <div className="relative z-10 w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300 shadow-2xl">
              <svg className="w-6 h-6 md:w-8 md:h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            
            <p className="relative z-10 mt-4 md:mt-6 text-white/90 font-medium tracking-[0.2em] text-[10px] md:text-xs uppercase drop-shadow-md">
              Play Video
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
