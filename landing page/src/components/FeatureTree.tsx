import { motion } from 'framer-motion';
import { Grid, LayoutTemplate, MessageSquare, ShieldCheck, Users, Video, Globe, Leaf } from 'lucide-react';

const features = [
  {
    id: 1,
    title: "Farmer's Toolkit",
    description: "15 AI-powered tools covering every stage of farming — from sowing to selling. Crop Doctor, Price Advisor, Fertilizer Calculator, and 12 more. All free.",
    pill: "15 tools included",
    icon: <Grid className="w-8 h-8 text-white/30" />
  },
  {
    id: 2,
    title: "Farmily AI — Your Personal Farm Advisor",
    description: "A personalised AI that knows your crop, your district, and your language. It guides you through every tool, answers your questions, and remembers your conversations across days.",
    pill: "Speaks 13 languages",
    icon: <MessageSquare className="w-8 h-8 text-white/30" />
  },
  {
    id: 3,
    title: "Sell Directly. No Middlemen.",
    description: "List your produce on a government-verified marketplace. Only authenticated farmers can list. Every price is checked against the official mandi band so you are never underpaid.",
    pill: "Price band enforced",
    icon: <ShieldCheck className="w-8 h-8 text-white/30" />
  },
  {
    id: 4,
    title: "The App Teaches Itself to You",
    description: "First time using a tool? A spotlight dims everything except the one button you need. A voice reads the instruction in your language. You learn by doing, not by reading.",
    pill: "Voice-guided tutorials",
    icon: <LayoutTemplate className="w-8 h-8 text-white/30" />
  },
  {
    id: 5,
    title: "Farmily Connect — Your Farmer Community",
    description: "Share crop stories, ask questions, get answers from experts. Reply threads grow like animated root lines. Every post is in your language. The Crop Doctor AI responds when tagged.",
    pill: "All roles. One feed.",
    icon: <Users className="w-8 h-8 text-white/30" />
  },
  {
    id: 6,
    title: "For Buyers — Fresh. Fair. Traceable.",
    description: "Browse produce listed directly by verified farmers. Every product shows its mandi price benchmark. See exactly which farm your food comes from.",
    pill: "+7% vs Mandi shown on every card",
    icon: <ShieldCheck className="w-8 h-8 text-white/30" />
  },
  {
    id: 7,
    title: "Consult an Agriculture Expert",
    description: "Video call or chat with a verified crop doctor. Diagnose disease, get prescriptions, follow up on treatment outcomes. Available in your language.",
    pill: "Video + Chat",
    icon: <Video className="w-8 h-8 text-white/30" />
  },
  {
    id: 8,
    title: "13 Indian Languages. One App.",
    description: "Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Odia, Assamese, Urdu, and English. Switch language with one tap. Every word on every page translates instantly.",
    pill: "Google Translate powered",
    icon: <Globe className="w-8 h-8 text-white/30" />
  }
];

const featureImages: Record<number, string> = {
  1: "/landing-assets/Farmer's Toolkit.jpeg",
  2: "/landing-assets/Farmily AI — Your Personal Farm Advisor.jpeg",
  3: "/landing-assets/Sell Directly. No Middlemen..jpeg",
  4: "/landing-assets/The App Teaches Itself to You.png",
  5: "/landing-assets/Farmily Connect — Your Farmer Community.png",
  6: "/landing-assets/For Buyers — Fresh. Fair. Traceable..jpeg",
  7: "/landing-assets/Consult an Agriculture Expert.jpeg",
  8: "/landing-assets/13 Indian Languages. One App..jpeg"
};

const BranchLeaves = () => {
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 z-20 pointer-events-none">
      <motion.svg 
        className="absolute top-2 left-2 w-4 h-4 text-[#2E7D32]" 
        viewBox="0 0 24 24" 
        fill="currentColor"
        animate={{ y: [0, 10, 20], opacity: [1, 0.8, 0], rotate: [0, 45, 90] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 0.5 }}
      >
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      </motion.svg>
      <motion.svg 
        className="absolute top-4 right-2 w-3 h-3 text-[#388E3C]" 
        viewBox="0 0 24 24" 
        fill="currentColor"
        animate={{ y: [0, 15, 30], opacity: [1, 0.5, 0], rotate: [0, -30, -60] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear", delay: 1.2 }}
      >
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      </motion.svg>
      <svg className="absolute top-0 left-4 w-5 h-5 text-[#A5D6A7] opacity-80 rotate-45" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      </svg>
      <svg className="absolute bottom-2 right-4 w-4 h-4 text-[#2E7D32] opacity-60 -rotate-12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      </svg>
    </div>
  );
};

const BranchSVG = ({ direction }: { direction: 'left' | 'right' }) => {
  return (
    <svg 
      className={`absolute top-1/2 -translate-y-1/2 w-16 md:w-24 h-16 ${direction === 'left' ? 'right-0' : 'left-0'}`} 
      viewBox="0 0 100 50" 
      preserveAspectRatio="none"
    >
      <motion.path 
        d={direction === 'left' ? "M 100 40 C 50 40, 30 10, 0 10" : "M 0 40 C 50 40, 70 10, 100 10"} 
        fill="none" 
        stroke="#3E2723" 
        strokeWidth="6" 
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
      <motion.circle
        cx={direction === 'left' ? 0 : 100}
        cy="10"
        r="4"
        fill="#4E342E"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.3, delay: 0.8 }}
      />
    </svg>
  );
};

export function FeatureTree() {
  return (
    <section className="relative w-full bg-gradient-to-b from-[#000D00] via-[#010801] to-[#020F02] pt-32 pb-20 overflow-hidden">
      {/* Leaf Pattern Background */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 10c10 0 15 10 15 20s-5 20-15 20-15-10-15-20 5-20 15-20z\' fill=\'%23ffffff\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
          backgroundSize: '60px 60px'
        }}
      />

      {/* Header */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-6 mb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center"
        >
          <div className="rounded-full border border-white/20 bg-white/5 backdrop-blur px-4 py-1.5 text-xs tracking-widest uppercase text-green-300 font-medium mb-8">
            Built for Every Indian Farmer
          </div>
          <h2 id="everything-a-farmer-needs" className="font-playfair text-5xl md:text-6xl text-white font-normal mb-6">
            <span className="bg-gradient-to-r from-[#F9A825] to-[#FFF176] bg-clip-text text-transparent">Everything</span> a Farmer Needs
          </h2>
          <p className="font-jakarta text-base text-white/50 max-w-xl mx-auto">
            One platform. Every tool. Every language. Every stage of farming.
          </p>
        </motion.div>
      </div>

      {/* Tree Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* The Trunk */}
        <div className="absolute left-1/2 top-0 bottom-64 w-3 md:w-4 -translate-x-1/2 bg-[#3E2723] rounded-full shadow-[inset_2px_0_4px_rgba(78,52,46,0.5)] z-0">
          {/* Bark texture lines */}
          <div className="absolute left-[2px] top-0 bottom-0 w-[1px] bg-[#4E342E] opacity-50" />
          <div className="absolute right-[2px] top-0 bottom-0 w-[1px] bg-[#4E342E] opacity-50" />
        </div>

        {/* Branches */}
        <div className="relative z-10 flex flex-col gap-24 md:gap-32 pb-32">
          {features.map((feature, index) => {
            const isLeft = index % 2 === 0;

            return (
              <div key={feature.id} className="relative flex items-center justify-center w-full">
                {/* Branch Junction Leaves */}
                <BranchLeaves />

                {/* Left Side */}
                <div className="w-1/2 flex justify-end pr-8 md:pr-16 relative">
                  {isLeft ? (
                    // Screenshot Card
                    <motion.div
                      initial={{ opacity: 0, x: -60 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                      className="w-full max-w-[340px] h-[220px] rounded-2xl border border-white/20 overflow-hidden relative z-10 shadow-[0_0_30px_rgba(46,125,50,0.2)]"
                    >
                      <img src={featureImages[feature.id as keyof typeof featureImages]} alt={feature.title} className="w-full h-full object-cover relative z-10 transform transition-transform duration-700 hover:scale-105" />
                    </motion.div>
                  ) : (
                    // Explanation Panel
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
                      className="w-full max-w-[340px] text-right relative z-10"
                    >
                      <div className="absolute -right-4 -top-8 text-6xl font-playfair text-white/5 font-normal select-none pointer-events-none">
                        0{feature.id}
                      </div>
                      <h3 className="font-playfair text-2xl text-white mb-3 relative z-10">{feature.title}</h3>
                      <p className="font-jakarta text-sm text-white/60 leading-relaxed mb-4 relative z-10 ml-auto">
                        {feature.description}
                      </p>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.7 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.4, delay: 0.5 }}
                        className="inline-block rounded-full bg-green-900/30 border border-green-500/30 px-3 py-1 text-xs text-green-400 relative z-10"
                      >
                        {feature.pill}
                      </motion.div>
                    </motion.div>
                  )}
                  {isLeft && <BranchSVG direction="left" />}
                </div>

                {/* Right Side */}
                <div className="w-1/2 flex justify-start pl-8 md:pl-16 relative">
                  {!isLeft ? (
                    // Screenshot Card
                    <motion.div
                      initial={{ opacity: 0, x: 60 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                      className="w-full max-w-[340px] h-[220px] rounded-2xl border border-white/20 overflow-hidden relative z-10 shadow-[0_0_30px_rgba(46,125,50,0.2)]"
                    >
                      <img src={featureImages[feature.id as keyof typeof featureImages]} alt={feature.title} className="w-full h-full object-cover relative z-10 transform transition-transform duration-700 hover:scale-105" />
                    </motion.div>
                  ) : (
                    // Explanation Panel
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
                      className="w-full max-w-[340px] text-left relative z-10"
                    >
                      <div className="absolute -left-4 -top-8 text-6xl font-playfair text-white/5 font-normal select-none pointer-events-none">
                        0{feature.id}
                      </div>
                      <h3 className="font-playfair text-2xl text-white mb-3 relative z-10">{feature.title}</h3>
                      <p className="font-jakarta text-sm text-white/60 leading-relaxed mb-4 relative z-10">
                        {feature.description}
                      </p>
                      <motion.div
                        initial={{ opacity: 0, scale: 0.7 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.4, delay: 0.5 }}
                        className="inline-block rounded-full bg-green-900/30 border border-green-500/30 px-3 py-1 text-xs text-green-400 relative z-10"
                      >
                        {feature.pill}
                      </motion.div>
                    </motion.div>
                  )}
                  {!isLeft && <BranchSVG direction="right" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Roots and Earth */}
        <div className="relative w-full h-64 md:h-80 flex justify-center mt-10">
          <svg className="absolute top-0 w-[600px] md:w-[800px] h-full z-10" viewBox="0 0 800 300" fill="none">
            {/* Main Roots Left */}
            <motion.path d="M 400 0 C 400 100, 200 150, 50 250" stroke="#3E2723" strokeWidth="12" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, ease: "easeOut"}} />
            <motion.path d="M 400 0 C 400 80, 250 120, 150 200" stroke="#3E2723" strokeWidth="8" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, ease: "easeOut"}} />
            
            {/* Main Roots Right */}
            <motion.path d="M 400 0 C 400 100, 600 150, 750 250" stroke="#3E2723" strokeWidth="12" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, ease: "easeOut"}} />
            <motion.path d="M 400 0 C 400 80, 550 120, 650 200" stroke="#3E2723" strokeWidth="8" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, ease: "easeOut"}} />
            
            {/* Secondary Roots */}
            <motion.path d="M 250 135 C 200 180, 150 220, 100 280" stroke="#3E2723" strokeWidth="4" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, delay: 0.2, ease: "easeOut"}} />
            <motion.path d="M 320 100 C 280 150, 250 180, 200 230" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, delay: 0.3, ease: "easeOut"}} />
            
            <motion.path d="M 550 135 C 600 180, 650 220, 700 280" stroke="#3E2723" strokeWidth="4" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, delay: 0.2, ease: "easeOut"}} />
            <motion.path d="M 480 100 C 520 150, 550 180, 600 230" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{ once: true, margin: "-100px" }} transition={{duration: 1.2, delay: 0.3, ease: "easeOut"}} />
          </svg>

          {/* Earth Patch */}
          <div className="absolute bottom-0 w-full max-w-[900px] h-48 z-0">
            <div className="absolute inset-0 rounded-t-[100%] bg-gradient-to-b from-[rgba(62,39,35,0.8)] to-transparent opacity-90" />
            <div 
              className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22 opacity=%220.05%22/%3E%3C/svg%3E')] opacity-30 mix-blend-overlay rounded-t-[100%]" 
              style={{ maskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 100%)' }}
            />
          </div>

          {/* Anchor Text */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="absolute bottom-10 z-20 text-center w-full px-6"
          >
            <p className="font-playfair italic text-xl md:text-2xl text-white/60 mb-2">Farmily is rooted in one belief —</p>
            <p className="font-playfair text-2xl md:text-3xl text-white font-normal">Every farmer deserves fair value for their work.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
