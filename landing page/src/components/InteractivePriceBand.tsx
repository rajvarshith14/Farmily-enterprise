import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Star, Trophy } from 'lucide-react';

const commodities = [
  { name: 'Tomato', min: 800, max: 1500, modal: 1100, premium: 1600 },
  { name: 'Onion', min: 600, max: 1200, modal: 900, premium: 1300 },
  { name: 'Rice', min: 1800, max: 2400, modal: 2100, premium: 2600 },
  { name: 'Wheat', min: 2015, max: 2200, modal: 2100, premium: 2400 },
  { name: 'Cotton', min: 5500, max: 6800, modal: 6200, premium: 7200 },
  { name: 'Mango', min: 1500, max: 3500, modal: 2500, premium: 4000 }
];

export function InteractivePriceBand() {
  const [activeCommIdx, setActiveCommIdx] = useState(0);
  const comm = commodities[activeCommIdx];
  
  // Slider state
  const [price, setPrice] = useState(comm.modal);
  const [quantity, setQuantity] = useState(10);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Range calculation
  const sliderMin = comm.min * 0.8; // Give some room below min
  const sliderMax = comm.premium * 1.1; // Give some room above premium
  const range = sliderMax - sliderMin;

  // Update price when commodity changes
  useEffect(() => {
    setPrice(commodities[activeCommIdx].modal);
  }, [activeCommIdx]);

  // Handle drag logic
  const handleMove = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = x / rect.width;
    const newPrice = Math.round(sliderMin + percentage * range);
    setPrice(newPrice);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    handleMove(e.clientX);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Status calculation
  let status: 'below' | 'fair' | 'premium' | 'export';
  if (price < comm.min) status = 'below';
  else if (price <= comm.max) status = 'fair';
  else if (price < comm.premium) status = 'premium';
  else status = 'export';

  // Percentages for track gradients
  const minPct = ((comm.min - sliderMin) / range) * 100;
  const maxPct = ((comm.max - sliderMin) / range) * 100;
  const premiumPct = ((comm.premium - sliderMin) / range) * 100;
  const currentPct = ((price - sliderMin) / range) * 100;

  return (
    <section className="relative w-full py-24 px-6 overflow-hidden">
      {/* Top and Bottom Blends to remove hard lines while keeping global sparkles visible */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#050A05] to-transparent z-0 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#020F02] to-transparent z-0 pointer-events-none" />
      
      {/* Background Transition */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(27,94,32,0.2) 0%, transparent 100%)',
        }}
      />
      
      <motion.div 
        initial={{ y: 60, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block rounded-full border border-white/20 bg-white/5 backdrop-blur px-4 py-1.5 text-xs tracking-widest uppercase text-green-300 font-medium mb-6">
            Fair Price. Your Choice.
          </div>
          <h2 className="font-playfair text-5xl md:text-6xl text-white font-normal leading-tight">
            Sell at the<br/>
            <span className="bg-gradient-to-r from-[#F9A825] to-[#FFF176] bg-clip-text text-transparent">Right Price.</span>
          </h2>
          <p className="font-jakarta text-base text-white/50 max-w-2xl mx-auto mt-5 leading-relaxed">
            Farmily enforces a government-verified mandi price band on every listing. You set your price within the fair range — or apply for an exception if your produce deserves a premium. No middleman, no manipulation. Just transparent pricing.
          </p>
        </div>

        {/* Widget Card */}
        <div className="relative max-w-3xl mx-auto">
          {/* Animated Border Glow */}
          <div className="absolute -inset-[2px] rounded-3xl z-0 overflow-hidden">
            <div className="absolute inset-[-50%] animate-[spin_4s_linear_infinite]"
              style={{
                background: 'conic-gradient(from 0deg, transparent 0%, rgba(46,125,50,0.1) 25%, rgba(46,125,50,0.5) 50%, rgba(46,125,50,0.1) 75%, transparent 100%)'
              }}
            />
          </div>

          <div className="relative z-10 bg-black/40 backdrop-blur-2xl rounded-3xl p-6 md:p-10 border border-white/10 shadow-2xl">
            
            {/* Commodity Selector */}
            <div className="flex overflow-x-auto pb-4 md:pb-0 md:flex-wrap gap-3 mb-8 no-scrollbar">
              {commodities.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setActiveCommIdx(i)}
                  className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-jakarta transition-all duration-300 ${
                    i === activeCommIdx 
                      ? 'bg-[#2E7D32] text-white border-transparent shadow-[0_0_20px_rgba(46,125,50,0.5)]' 
                      : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Mandi Benchmark Display */}
            <div className="bg-white/5 rounded-2xl px-6 py-4 mb-10 flex flex-col md:flex-row justify-between gap-6">
              <div>
                <div className="text-xs tracking-widest uppercase text-white/30 mb-1">Govt. Mandi Reference</div>
                <div className="font-playfair text-3xl text-white flex items-center gap-2">
                  <AnimatePresence mode="popLayout">
                    <motion.span key={`min-${comm.name}`} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}}>
                      ₹{comm.min}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-white/30 text-xl">—</span>
                  <AnimatePresence mode="popLayout">
                    <motion.span key={`max-${comm.name}`} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}}>
                      ₹{comm.max}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-lg text-white/50 ml-1">/ qtl</span>
                </div>
              </div>
              <div className="md:text-right">
                <div className="text-xs text-white/30 mb-1">Modal Price Today</div>
                <div className="font-playfair text-2xl text-green-400">
                  <AnimatePresence mode="popLayout">
                    <motion.span key={`modal-${comm.name}`} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}}>
                      ₹{comm.modal}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-base text-white/50 ml-1">/ qtl</span>
                </div>
              </div>
            </div>

            {/* Main Interactive Area */}
            <div className="flex flex-col md:flex-row gap-10 items-center mb-10">
              
              {/* Slider Section */}
              <div className="flex-1 w-full">
                <div 
                  className="relative h-16 w-full touch-none select-none cursor-pointer"
                  ref={trackRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                >
                  {/* Track Backgrounds */}
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-4 rounded-full overflow-hidden flex">
                    <div style={{ width: `${minPct}%` }} className="h-full bg-red-900/40" />
                    <div style={{ width: `${maxPct - minPct}%` }} className="h-full bg-gradient-to-r from-[#2E7D32] to-[#4CAF50]" />
                    <div style={{ width: `${premiumPct - maxPct}%` }} className="h-full bg-gradient-to-r from-[#F9A825] to-[#FFF176]" />
                    <div style={{ width: `${100 - premiumPct}%` }} className="h-full bg-white/10" />
                  </div>

                  {/* Fixed Markers */}
                  <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-6 bg-white/50 pointer-events-none" style={{ left: `${minPct}%` }}>
                    <div className="absolute top-8 -translate-x-1/2 text-[10px] text-white/50 whitespace-nowrap">Min ₹{comm.min}</div>
                  </div>
                  <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-6 bg-white/50 pointer-events-none" style={{ left: `${maxPct}%` }}>
                    <div className="absolute top-8 -translate-x-1/2 text-[10px] text-white/50 whitespace-nowrap">Max ₹{comm.max}</div>
                  </div>

                  {/* Draggable Handle */}
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 bg-white rounded-full border-4 border-[#2E7D32] shadow-lg pointer-events-none"
                    style={{ 
                      left: `${currentPct}%`,
                      boxShadow: status === 'below' ? '0 0 15px rgba(211,47,47,0.5)' : 
                                 status === 'fair' ? '0 0 15px rgba(46,125,50,0.5)' : 
                                 '0 0 15px rgba(249,168,37,0.5)'
                    }}
                  >
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-black/80 backdrop-blur border border-white/20 rounded-lg px-3 py-1 text-white font-playfair text-lg font-bold whitespace-nowrap">
                      ₹{price}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/80" />
                    </div>
                  </div>
                </div>
              </div>

              {/* FIFA Card */}
              <motion.div 
                key={status} // Force re-animation on status change
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 0.3 }}
                className="w-[160px] h-[220px] shrink-0 rounded-2xl border border-[#F9A825]/50 p-4 flex flex-col items-center justify-between relative overflow-hidden shadow-[0_0_30px_rgba(26,35,126,0.3)]"
                style={{
                  background: 'linear-gradient(135deg, #1A237E 0%, #283593 50%, rgba(40,53,147,0.2) 100%)'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                <div className="relative z-10 font-playfair text-sm text-yellow-300 tracking-widest uppercase text-center w-full border-b border-white/10 pb-2">
                  {comm.name}
                </div>
                
                <div className="relative z-10 flex flex-col items-center">
                  <div className="font-playfair text-4xl text-white font-bold">₹{price}</div>
                  <div className="text-xs text-white/50 mt-1">/ qtl</div>
                </div>

                <div className="relative z-10 w-full">
                  {status === 'below' && <div className="bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] uppercase tracking-wider text-center py-1.5 rounded-md font-bold">Below Market ⚠</div>}
                  {status === 'fair' && <div className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px] uppercase tracking-wider text-center py-1.5 rounded-md font-bold">Fair Price ✓</div>}
                  {status === 'premium' && <div className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] uppercase tracking-wider text-center py-1.5 rounded-md font-bold">Premium Listing ★</div>}
                  {status === 'export' && <div className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 text-[10px] uppercase tracking-wider text-center py-1.5 rounded-md font-bold">Export Grade 🏆</div>}
                </div>
              </motion.div>
            </div>

            {/* Empowerment Message */}
            <div className="h-24 mb-8">
              <AnimatePresence mode="wait">
                {status === 'below' && (
                  <motion.div key="below" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="bg-amber-950/50 border border-amber-500/30 rounded-xl px-5 py-3 flex gap-3 items-start h-full">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="font-jakarta text-sm text-amber-200">This price is lower than today's market rate. You can ask for more — buyers expect to pay the fair price.</p>
                  </motion.div>
                )}
                {status === 'fair' && (
                  <motion.div key="fair" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="bg-green-950/50 border border-green-500/30 rounded-xl px-5 py-3 flex gap-3 items-start h-full">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                    <p className="font-jakarta text-sm text-green-200">Your price is within the government-verified fair range. This listing will be accepted and visible to all buyers.</p>
                  </motion.div>
                )}
                {status === 'premium' && (
                  <motion.div key="premium" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="bg-amber-900/40 border border-amber-500/30 rounded-xl px-5 py-3 flex gap-3 items-start h-full">
                    <Star className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="font-jakarta text-sm text-amber-200">Your price is above the standard band. This is allowed for certified organic or premium-grade produce. Add a quality certificate to support this price.</p>
                  </motion.div>
                )}
                {status === 'export' && (
                  <motion.div key="export" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="bg-yellow-900/40 border border-yellow-500/30 rounded-xl px-5 py-3 flex gap-3 items-start h-full">
                    <Trophy className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                    <p className="font-jakarta text-sm text-yellow-200">Export-grade pricing. This listing will be highlighted to bulk buyers and institutional procurement teams.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quantity and Total */}
            <div className="flex flex-col sm:flex-row gap-6 mb-10">
              <div className="flex-1">
                <label className="block text-xs text-white/50 mb-2">Quantity (qtl)</label>
                <input 
                  type="number" 
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-jakarta focus:outline-none focus:border-green-500/50 transition-colors"
                />
              </div>
              <div className="flex-1 sm:text-right">
                <div className="text-xs text-white/50 mb-1">Total Value</div>
                <div className="font-playfair text-3xl text-green-400">₹{(price * quantity).toLocaleString()}</div>
                <div className="text-[10px] text-white/30 mt-1">Estimated listing value</div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center">
              <button className="w-full bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-2xl px-8 py-5 text-base font-semibold tracking-wide shadow-[0_0_30px_rgba(46,125,50,0.4)] hover:shadow-[0_0_50px_rgba(46,125,50,0.7)] hover:scale-[1.02] transition-all duration-300">
                List This Produce on Farmily
              </button>
              <p className="text-xs text-white/30 mt-4">Only government-verified farmers can list. Registration is free.</p>
            </div>

          </div>
        </div>

        {/* Trust Footnote */}
        <div className="mt-8 flex flex-wrap justify-center items-center gap-3 text-xs text-white/30 font-jakarta">
          <span>Prices sourced from data.gov.in Mandi API</span>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <span>Updated daily</span>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <span>Zero commission to Farmily</span>
        </div>
      </motion.div>
    </section>
  );
}
