import { motion } from 'framer-motion';

export function Navigation({ onLoginClick, onNavigate }: { onLoginClick?: (role?: string) => void, onNavigate?: (tab: string) => void }) {
  return (
    <nav className="relative z-40 flex flex-row justify-between items-center px-6 md:px-10 py-8 w-full max-w-screen-xl mx-auto">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex items-center"
      >
        <img src="/logos/Farmily.png" alt="Farmily" className="h-12 md:h-14 object-contain drop-shadow-md brightness-0 invert" />
      </motion.div>

      {/* Desktop Links */}
      <div className="hidden md:flex gap-8">
        <button onClick={() => onLoginClick?.('farmer')} className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline">Farmers</button>
        <button onClick={() => onLoginClick?.('buyer')} className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline">Buyers</button>
        <button onClick={() => onNavigate?.('connect')} className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline">Community</button>
        <button onClick={() => onNavigate?.('learn')} className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline">Learn</button>
        <button onClick={() => document.getElementById('everything-a-farmer-needs')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline">About</button>
      </div>

      {/* CTA Button */}
      <motion.button
        onClick={() => onLoginClick?.()}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="liquid-glass rounded-full px-7 py-3 text-sm text-white font-medium hover:border-white/40 hover:bg-white/10 transition-all duration-300 hover:scale-105 border border-white/15"
      >
        Enter Farmily
      </motion.button>
    </nav>
  );
}
