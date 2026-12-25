import { motion } from 'framer-motion';

export function Navigation() {
  const links = ['Farmers', 'Buyers', 'Community', 'Learn', 'About'];

  return (
    <nav className="relative z-40 flex flex-row justify-between items-center px-6 md:px-10 py-8 w-full max-w-screen-xl mx-auto">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex items-center"
      >
        <img 
          src="/logo.png" 
          alt="Farmily Logo" 
          className="h-10 md:h-12 w-auto object-contain"
          onError={(e) => {
            // Fallback to text if image fails to load
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
        <span className="hidden font-playfair text-[2rem] text-white relative">
          Farm<span className="relative">
            i
            <svg 
              className="absolute -top-[14px] left-1/2 -translate-x-1/2 w-4 h-4 text-[#F9A825]" 
              viewBox="0 0 24 24" 
              fill="currentColor"
            >
              <path d="M12 7a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5z" />
              <path d="M12 2v3M19.07 4.93l-2.12 2.12M22 12h-3M19.07 19.07l-2.12-2.12M12 22v-3M4.93 19.07l2.12-2.12M2 12h3M4.93 4.93l2.12 2.12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>ly
        </span>
      </motion.div>

      {/* Desktop Links */}
      <div className="hidden md:flex gap-8">
        {links.map((link) => (
          <a
            key={link}
            href={`#${link.toLowerCase()}`}
            className="text-sm tracking-widest uppercase text-white/60 hover:text-white transition-colors duration-300 nav-link-underline"
          >
            {link}
          </a>
        ))}
      </div>

      {/* CTA Button */}
      <motion.button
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
