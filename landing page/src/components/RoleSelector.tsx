import { motion } from 'framer-motion';
import { Sprout, ShoppingBasket, Stethoscope, Truck, Warehouse } from 'lucide-react';

const roles = [
  {
    id: "farmer",
    title: "Farmer",
    icon: <Sprout className="w-10 h-10 text-[#2E7D32]" />,
    color: "#2E7D32",
    desc: "List produce, use 15 AI tools, get fair prices, consult experts.",
    pill: "Start Free →",
    pillColor: "bg-[#2E7D32]/20 text-[#2E7D32] border-[#2E7D32]/30"
  },
  {
    id: "buyer",
    title: "Buyer",
    icon: <ShoppingBasket className="w-10 h-10 text-[#F9A825]" />,
    color: "#F9A825",
    desc: "Browse verified farm produce, compare mandi prices, order directly.",
    pill: "Browse Market →",
    pillColor: "bg-[#F9A825]/20 text-[#F9A825] border-[#F9A825]/30"
  },
  {
    id: "expert",
    title: "Expert",
    icon: <Stethoscope className="w-10 h-10 text-[#64B5F6]" />,
    color: "#64B5F6",
    desc: "Diagnose crop issues, consult farmers via video, contribute knowledge.",
    pill: "Join as Expert →",
    pillColor: "bg-[#64B5F6]/20 text-[#64B5F6] border-[#64B5F6]/30"
  },
  {
    id: "delivery_partner",
    title: "Delivery Partner",
    icon: <Truck className="w-10 h-10 text-[#FF8A65]" />,
    color: "#FF8A65",
    desc: "Accept farm delivery orders, manage routes, earn per delivery.",
    pill: "Register →",
    pillColor: "bg-[#FF8A65]/20 text-[#FF8A65] border-[#FF8A65]/30"
  },
  {
    id: "storage_partner",
    title: "Storage Partner",
    icon: <Warehouse className="w-10 h-10 text-[#B39DDB]" />,
    color: "#B39DDB",
    desc: "List warehouse capacity, manage cold chain, support farmers.",
    pill: "List Space →",
    pillColor: "bg-[#B39DDB]/20 text-[#B39DDB] border-[#B39DDB]/30"
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } }
};

export function RoleSelector({ onLoginClick }: { onLoginClick?: (role?: string) => void }) {
  return (
    <section className="relative z-40 py-24 px-6 max-w-screen-xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="font-playfair text-4xl md:text-5xl text-white font-normal">Who are you on Farmily?</h2>
        <p className="font-jakarta text-base text-white/50 mt-3">One platform built for every person in the agricultural chain.</p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
        className="flex flex-row flex-wrap justify-center gap-4"
      >
        {roles.map((role, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            onClick={() => onLoginClick?.(role.id)}
            whileHover={{ scale: 1.04, boxShadow: `0 0 30px ${role.color}66`, borderColor: role.color }}
            whileTap={{ scale: 0.98 }}
            className="w-full sm:w-[200px] h-[280px] liquid-glass rounded-2xl p-6 flex flex-col items-center text-center cursor-pointer transition-all duration-300 border-t-[3px] border-transparent"
            style={{ borderTopColor: role.color }}
          >
            <div className="mb-4">{role.icon}</div>
            <h3 className="font-playfair text-xl text-white mb-2">{role.title}</h3>
            <p className="font-jakarta text-xs text-white/55 flex-grow">{role.desc}</p>
            <div className={`mt-4 px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider border ${role.pillColor}`}>
              {role.pill}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
