import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  IndianRupee, Leaf, Landmark, CloudSun, Store, Microscope, 
  ArrowRightLeft, FlaskConical, Calculator, Droplets, Scale, 
  CalendarDays, Layers, Repeat, AlertCircle 
} from 'lucide-react';

const tools = [
  {
    id: 'price-advisor',
    name: 'AI Price Advisor',
    icon: IndianRupee,
    accent: '#F9A825',
    category: 'Market Intelligence',
    description: 'Enter your crop, quality grade, and location. The AI analyses live mandi data from data.gov.in and historical price trends to suggest the best selling price range and timing strategy. Know what your crop is worth before you negotiate with anyone.',
    stats: ['Live mandi data', '30-day forecast', 'Strategy included']
  },
  {
    id: 'crop-doctor',
    name: 'Crop Doctor',
    icon: Leaf,
    accent: '#EF5350',
    category: 'Health & Diagnosis',
    description: 'Upload a photo of your diseased or damaged plant. Farmily\'s AI analyses the image and identifies the disease, pest, or deficiency with a confidence score. You receive both organic and chemical treatment options in your language, with a suggestion to show the result at your nearest agri-input shop.',
    stats: ['Image analysis', '96% accuracy', 'Organic + Chemical treatments']
  },
  {
    id: 'govt-schemes',
    name: 'Govt. Schemes',
    icon: Landmark,
    accent: '#42A5F5',
    category: 'Financial Planning',
    description: 'Filter government schemes by your state, crop type, and farmer category. Farmily shows you PM-KISAN, PMFBY, Rythu Bandhu, and dozens more schemes you are eligible for — with the application process explained simply in your language.',
    stats: ['State-specific', 'Eligibility check', 'Application guide']
  },
  {
    id: 'weather',
    name: 'Weather',
    icon: CloudSun,
    accent: '#64B5F6',
    category: 'Farm Operations',
    description: 'See a 7-day hyperlocal weather forecast powered by OpenWeatherMap for your exact district. The AI generates crop-specific alerts — heatwave warnings, disease risk periods, ideal spray windows — so you act before the weather damages your harvest.',
    stats: ['7-day forecast', 'Hyperlocal alerts', 'Spray windows']
  },
  {
    id: 'mandi-prices',
    name: 'Mandi Prices',
    icon: Store,
    accent: '#66BB6A',
    category: 'Market Intelligence',
    description: 'Live minimum, maximum, and modal prices for your crops across nearby mandis, pulled fresh every day from the government\'s data.gov.in API. Compare prices across markets and pick the mandi that pays the most before you load your produce.',
    stats: ['Daily updates', 'Min/Max/Modal', 'Distance sorting']
  },
  {
    id: 'crop-clinic',
    name: 'Crop Clinic',
    icon: Microscope,
    accent: '#AB47BC',
    category: 'Health & Diagnosis',
    description: 'Describe your crop symptoms in your own language — typing or speaking — and the AI generates a detailed diagnosis with treatment plan. Combines image analysis with symptom text for higher accuracy than photo-only diagnosis.',
    stats: ['Voice input', 'Symptom analysis', 'Treatment plan']
  },
  {
    id: 'middleman-check',
    name: 'Middleman Price Check',
    icon: ArrowRightLeft,
    accent: '#FF7043',
    category: 'Market Intelligence',
    description: 'Enter the price a trader or commission agent has offered you. Farmily instantly compares it against the current mandi reference price and calculates exactly how much you are being underpaid. Generates a negotiation script in your language so you can push back confidently.',
    stats: ['Instant comparison', 'Loss calculator', 'Negotiation script']
  },
  {
    id: 'fertilizer-calc',
    name: 'Fertilizer Calculator',
    icon: FlaskConical,
    accent: '#26A69A',
    category: 'Farm Operations',
    description: 'Input your crop type, land size in acres, and optionally your soil test results. The AI calculates the precise NPK — Nitrogen, Phosphorus, Potassium — dosage required, the correct application schedule, and the estimated cost. Prevents both over-fertilizing and under-fertilizing.',
    stats: ['NPK precision', 'Cost estimate', 'Application schedule']
  },
  {
    id: 'loan-calc',
    name: 'Loan Calculator',
    icon: Calculator,
    accent: '#FFCA28',
    category: 'Financial Planning',
    description: 'Calculate your monthly EMI for agricultural loans — KCC, tractor loans, equipment financing. Enter the principal, interest rate, and tenure. Understand your repayment schedule and whether the loan is affordable before you commit.',
    stats: ['EMI breakdown', 'Interest comparison', 'KCC supported']
  },
  {
    id: 'irrigation-planner',
    name: 'Irrigation Planner',
    icon: Droplets,
    accent: '#29B6F6',
    category: 'Farm Operations',
    description: 'Enter your crop stage, soil type, and check recent rainfall data. The planner tells you when and how much to irrigate, preventing both water stress and root rot from overwatering. Integrates with the weather forecast so irrigation advice adjusts to predicted rain.',
    stats: ['Soil moisture', 'Rainfall integration', 'Water saving']
  },
  {
    id: 'seed-rate',
    name: 'Seed Rate Calculator',
    icon: Scale,
    accent: '#A5D6A7',
    category: 'Farm Operations',
    description: 'Tell the calculator your crop, sowing method, and land size. It returns the exact quantity of seed to purchase — not too much wasted, not too little resulting in sparse fields. Includes optimal spacing recommendations for yield maximisation.',
    stats: ['Yield maximization', 'Spacing guide', 'Cost optimization']
  },
  {
    id: 'harvest-planner',
    name: 'Harvest Planner',
    icon: CalendarDays,
    accent: '#FFCC80',
    category: 'Farm Operations',
    description: 'Enter your sowing date and current crop stage. The planner predicts your harvest window, the signs to watch for readiness — moisture content, colour changes, peduncle yellowing — and the best time to sell based on the seasonal price forecast from the AI Price Advisor.',
    stats: ['Readiness signs', 'Window prediction', 'Price sync']
  },
  {
    id: 'soil-health',
    name: 'Soil Health Tracker',
    icon: Layers,
    accent: '#8D6E63',
    category: 'Health & Diagnosis',
    description: 'Log your soil test values — pH, nitrogen, phosphorus, potassium, organic carbon — and track them over time. The AI interprets each value against the ideal range for your crop and gives specific amendment recommendations — gypsum for alkaline soil, FYM for low organic carbon.',
    stats: ['pH monitoring', 'NPK tracking', 'Amendment advice']
  },
  {
    id: 'crop-rotation',
    name: 'Crop Rotation Planner',
    icon: Repeat,
    accent: '#81C784',
    category: 'Farm Operations',
    description: 'Tell the planner what you grew this season. It recommends the optimal crop to grow next season based on what your soil needs — legumes after heavy feeders, deep-rooted crops after shallow ones — and explains how the rotation will reduce your fertilizer cost and break pest cycles.',
    stats: ['Soil recovery', 'Pest breaking', 'Yield boosting']
  },
  {
    id: 'sos-emergency',
    name: 'SOS Emergency',
    icon: AlertCircle,
    accent: '#F44336',
    category: 'Emergency',
    description: 'One tap. Two options. If something is wrong with your crop right now, tap My Crop Has a Problem and go directly to Crop Doctor — camera opens immediately. If you need a fair price urgently, tap Check Fair Price and get the current mandi rate for your registered crop spoken aloud in your language within seconds.',
    stats: ['1-tap access', 'Instant camera', 'Voice readout']
  }
];

export function FarmersToolkit() {
  const [selectedTool, setSelectedTool] = useState<typeof tools[0] | null>(null);

  return (
    <section 
      className="relative w-full py-24 px-6 overflow-hidden bg-gradient-to-b from-[#020F02] to-[#050A05]"
      onClick={() => setSelectedTool(null)}
    >
      {/* Top Blend to remove hard line from FeatureTree */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#020F02] to-transparent z-10 pointer-events-none" />

      {/* Moving Gradient Blobs (New Background Effect) */}
      <motion.div 
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#2E7D32]/15 rounded-full blur-[100px] pointer-events-none z-0"
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -100, 50, 0],
          scale: [1, 1.2, 0.8, 1]
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div 
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#F9A825]/10 rounded-full blur-[80px] pointer-events-none z-0"
        animate={{
          x: [0, -80, 40, 0],
          y: [0, 80, -40, 0],
          scale: [1, 1.1, 0.9, 1]
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#8D6E63]/10 rounded-full blur-[120px] pointer-events-none z-0"
        animate={{
          x: ['-50%', '-40%', '-60%', '-50%'],
          y: ['-50%', '-60%', '-40%', '-50%'],
          scale: [1, 1.05, 0.95, 1]
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Background Transition */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, rgba(27,94,32,0.15) 0%, transparent 65%)',
        }}
      />
      
      {/* Animated Wheat Stalk Pattern */}
      <motion.div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.05]"
        animate={{
          backgroundPosition: ['0px 0px', '40px 40px'],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 5 Q22 10 20 15 Q18 20 20 25 Q22 30 20 35 M20 10 Q25 8 20 15 M20 15 Q15 13 20 20 M20 20 Q25 18 20 25 M20 25 Q15 23 20 30' stroke='%23ffffff' fill='none' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <div className="inline-block rounded-full border border-white/20 bg-white/5 backdrop-blur px-4 py-1.5 text-xs tracking-widest uppercase text-green-300 font-medium mb-6">
            Built for Every Stage of Farming
          </div>
          <h2 className="font-playfair text-5xl md:text-6xl text-white font-normal leading-tight">
            Farmer's<br/>
            <span className="bg-gradient-to-r from-[#F9A825] to-[#FFF176] bg-clip-text text-transparent">Toolkit</span>
          </h2>
          <p className="font-jakarta text-base text-white/50 max-w-xl mx-auto mt-4 text-center leading-relaxed">
            15 AI-powered tools. Every problem a farmer faces, solved in one place. Free. In your language. Always.
          </p>
        </motion.div>

        {/* Toolkit Grid */}
        <motion.div 
          layout
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-5xl mx-auto mt-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.05 } }
          }}
        >
          {tools.map((tool) => {
            const isSelected = selectedTool?.id === tool.id;
            return (
              <motion.div
                layout
                key={tool.id}
                variants={{
                  hidden: { opacity: 0, scale: 0.9 },
                  visible: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTool(isSelected ? null : tool);
                }}
                onKeyDown={(e) => { 
                  if (e.key === 'Enter' || e.key === ' ') { 
                    e.preventDefault(); 
                    e.stopPropagation();
                    setSelectedTool(isSelected ? null : tool); 
                  } 
                }}
                tabIndex={0}
                className={`group relative rounded-2xl backdrop-blur-md cursor-pointer transition-colors duration-300 overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#050A05] ${
                  isSelected 
                    ? 'col-span-2 md:col-span-3 lg:col-span-4 bg-[#2E7D32]/20 border border-[#2E7D32]/60 shadow-[0_0_25px_rgba(46,125,50,0.3)] z-10 flex flex-col md:flex-row min-h-[200px]' 
                    : 'bg-white/5 border border-white/8 hover:bg-white/10 hover:border-white/20 hover:scale-105 hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] flex flex-col items-center justify-center p-4 min-h-[130px]'
                }`}
                style={{
                  '--tw-ring-color': tool.accent
                } as React.CSSProperties}
              >
                {/* Rotating Gradient Hover Effect */}
                {!isSelected && (
                  <div className="absolute -inset-[150%] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0">
                    <div 
                      className="absolute inset-0 animate-[spin_4s_linear_infinite]"
                      style={{
                        background: `conic-gradient(from 0deg, transparent 0%, transparent 35%, ${tool.accent}60 50%, transparent 65%, transparent 100%)`
                      }}
                    />
                  </div>
                )}

                {tool.id === 'sos-emergency' && !isSelected && (
                  <div className="absolute inset-0 rounded-2xl border border-[#F44336] animate-[pulse_2s_ease-in-out_infinite] opacity-40 pointer-events-none" />
                )}
                
                {/* Left Side (or normal card) */}
                <motion.div 
                  layout
                  className={`relative z-10 flex flex-col items-center justify-center ${isSelected ? 'w-full md:w-[250px] p-6 bg-black/20 shrink-0' : 'w-full h-full'}`}
                >
                  <motion.div 
                    layout
                    className={`rounded-full flex items-center justify-center border shrink-0 ${isSelected ? 'w-14 h-14' : 'w-12 h-12'}`}
                    style={{ 
                      backgroundColor: `${tool.accent}26`,
                      borderColor: `${tool.accent}4D`,
                    }}
                  >
                    <tool.icon className={isSelected ? "w-7 h-7" : "w-6 h-6"} style={{ color: tool.accent }} />
                  </motion.div>
                  <motion.div 
                    layout
                    className={`text-center mt-3 leading-tight ${isSelected ? 'font-playfair text-2xl text-white' : 'font-jakarta text-xs font-semibold text-white/80'}`}
                  >
                    {tool.name}
                  </motion.div>
                </motion.div>

                {/* Right Side (Description) */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, delay: 0.1 }}
                      className="flex-1 p-6 md:p-8 border-t md:border-t-0 md:border-l border-white/10 flex flex-col justify-center"
                    >
                      <div 
                        className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-jakarta font-medium uppercase tracking-wider mb-3 border w-fit"
                        style={{ 
                          color: tool.accent, 
                          backgroundColor: `${tool.accent}1A`,
                          borderColor: `${tool.accent}33`
                        }}
                      >
                        {tool.category}
                      </div>
                      <p className="font-jakarta text-base text-white/65 leading-relaxed">
                        {tool.description}
                      </p>
                      <div className="flex items-center flex-wrap gap-2 text-xs text-white/40 font-jakarta mt-5">
                        {tool.stats.map((stat, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <span>{stat}</span>
                            {i < tool.stats.length - 1 && <span>&middot;</span>}
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col items-start mt-6">
                        <button 
                          className="text-sm font-jakarta font-medium hover:underline cursor-pointer bg-transparent border-none p-0"
                          style={{ color: tool.accent }}
                        >
                          Try This Tool &rarr;
                        </button>
                        <span className="text-xs text-white/25 mt-1">Free after registration</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
