import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

function CountUp({ end, prefix = '', suffix = '', duration = 1.5 }: { end: number, prefix?: string, suffix?: string, duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      let startTime: number;
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setCount(end); // Ensure it ends exactly on the target
        }
      };
      window.requestAnimationFrame(step);
    }
  }, [isInView, end, duration]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

export function StatsBar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="relative z-40 max-w-screen-lg mx-auto px-6 pb-24 pt-12"
    >
      <div className="flex flex-col md:flex-row justify-center items-center md:items-stretch gap-10 md:gap-0">
        
        <div className="flex flex-col items-center text-center md:flex-1">
          <span className="font-playfair text-4xl text-white font-normal">
            <CountUp end={2400} prefix="₹" suffix="+" />
          </span>
          <span className="font-jakarta text-xs tracking-widest uppercase text-white/40 mt-2">Average Monthly Savings</span>
        </div>

        <div className="hidden md:block w-[1px] bg-white/10" />

        <div className="flex flex-col items-center text-center md:flex-1">
          <span className="font-playfair text-4xl text-white font-normal">
            <CountUp end={86} suffix="M" />
          </span>
          <span className="font-jakarta text-xs tracking-widest uppercase text-white/40 mt-2">Smallholder Farmers</span>
        </div>

        <div className="hidden md:block w-[1px] bg-white/10" />

        <div className="flex flex-col items-center text-center md:flex-1">
          <span className="font-playfair text-4xl text-white font-normal">
            <CountUp end={100} suffix="% Direct" />
          </span>
          <span className="font-jakarta text-xs tracking-widest uppercase text-white/40 mt-2">No Middlemen</span>
        </div>

      </div>
    </motion.div>
  );
}
