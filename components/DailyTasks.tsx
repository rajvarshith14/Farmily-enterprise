import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Task, User } from '../types';
import { getAITaskSuggestions, TaskSuggestion } from '../services/geminiService';
import { BrainIcon, CalendarIcon, MoreIcon } from './Icons';

interface DailyTasksProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  user: User | null;
  onToolClick: (id: string) => void;
}

const TASK_LOOKUP: Record<string, Record<string, { task: string; tool: string }>> = {
  "Tomato": {
    "January": { task: "Protect plants from frost and monitor for Late Blight development.", tool: "crop-doctor" },
    "February": { task: "Harvest winter crop; check prices daily for the best returns.", tool: "mandi-prices" },
    "March": { task: "Apply balanced NPK to boost flowering in summer transplants.", tool: "fertilizer-calc" },
    "April": { task: "Increase irrigation frequency as temperatures rise to prevent blossom end rot.", tool: "irrigation-planner" },
    "May": { task: "High heat stress — apply mulching and monitor for whitefly.", tool: "crop-doctor" },
    "June": { task: "Apply fungicide spray this week — monsoon humidity increases Early Blight risk.", tool: "crop-doctor" },
    "July": { task: "Ensure proper drainage in fields to prevent root rot during heavy rains.", tool: "weather" },
    "August": { task: "Support heavy fruiting branches and check for fruit borer symptoms.", tool: "crop-doctor" },
    "September": { task: "Harvesting first flushes — track current wholesale mandi rates.", tool: "mandi-prices" },
    "October": { task: "Prepare nursery beds for Rabi tomato sowing and treat seeds.", tool: "seed-rate-calculator" },
    "November": { task: "Transplant Rabi seedlings; apply basal fertilizer dose.", tool: "fertilizer-calc" },
    "December": { task: "Monitor leaf miner activity closely during cool damp nights.", tool: "crop-doctor" }
  },
  "Wheat": {
    "January": { task: "Apply second split of Nitrogen during tillering to boost yield.", tool: "fertilizer-calc" },
    "February": { task: "Monitor for yellow rust and terminal heat stress.", tool: "crop-doctor" },
    "March": { task: "Grain filling stage — monitor local heatwave alerts closely.", tool: "weather" },
    "April": { task: "Harvesting window approach — follow local mandi prices daily.", tool: "mandi-prices" },
    "May": { task: "Store harvested grains safely; check storage moisture levels.", tool: "weather" },
    "June": { task: "Deep summer ploughing to expose soilborne pests and pathogens.", tool: "task-reminder" },
    "July": { task: "Field preparation for Kharif crop; maintain soil records.", tool: "soil-health-tracker" },
    "August": { task: "Review crop rotation plans for the upcoming Rabi season.", tool: "crop-rotation-planner" },
    "September": { task: "Procure high-quality certified seeds before the rush.", tool: "seed-rate-calculator" },
    "October": { task: "Ensure optimal soil moisture (Palewa) before sowing.", tool: "irrigation-planner" },
    "November": { task: "Optimal sowing window open — prepare field and apply basal fertilizer dose now.", tool: "fertilizer-calc" },
    "December": { task: "First irrigation (CRI stage) is critical — schedule watering 21 days after sowing.", tool: "irrigation-planner" }
  },
  "Cotton": {
    "January": { task: "Complete final pickings and destroy crop residue to prevent pink bollworm.", tool: "crop-doctor" },
    "February": { task: "Clear fields and start deep ploughing for soil health.", tool: "soil-health-tracker" },
    "March": { task: "Check mandi rates for lint and plan your selling strategy.", tool: "price-advisor" },
    "April": { task: "Select and arrange Bt cotton hybrids suitable for your region.", tool: "seed-rate-calculator" },
    "May": { task: "Deep summer ploughing recommended for pest management before sowing.", tool: "task-reminder" },
    "June": { task: "Sowing time with the onset of monsoon; maintain plant spacing.", tool: "irrigation-planner" },
    "July": { task: "Weed management is critical — perform intercultural operations.", tool: "fertilizer-calc" },
    "August": { task: "Apply first top dressing of urea to support vegetative growth.", tool: "fertilizer-calc" },
    "September": { task: "Square and flowering stage — ensure no water stress.", tool: "irrigation-planner" },
    "October": { task: "Bollworm peak season — inspect plants daily and apply recommended pesticide if infestation found.", tool: "crop-doctor" },
    "November": { task: "First picking begins; ensure dry weather for clean cotton.", tool: "weather" },
    "December": { task: "Track market prices closely across nearby mandis.", tool: "mandi-prices" }
  },
  "Rice": {
    "January": { task: "Rabi (Boro) rice tillering stage — apply Nitrogen top dressing.", tool: "fertilizer-calc" },
    "February": { task: "Panicle initiation — maintain continuous shallow water layer.", tool: "irrigation-planner" },
    "March": { task: "Monitor for stem borer and blast disease as humidity fluctuates.", tool: "crop-doctor" },
    "April": { task: "Harvest Boro rice and safely dry grains before storage.", tool: "weather" },
    "May": { task: "Sow green manure crops (Dhaincha) to improve soil fertility.", tool: "soil-health-tracker" },
    "June": { task: "Nursery preparation time — ensure quality seeds and adequate water.", tool: "seed-rate-calculator" },
    "July": { task: "Transplanting window — maintain optimal plant spacing and water depth.", tool: "irrigation-planner" },
    "August": { task: "Active tillering — apply second split of urea and monitor weeds.", tool: "fertilizer-calc" },
    "September": { task: "Watch for Brown Plant Hopper buildup at the base of plants.", tool: "crop-doctor" },
    "October": { task: "Grain maturity — track mandi trends before harvesting.", tool: "price-advisor" },
    "November": { task: "Harvest Kharif paddy and manage crop stubble responsibly.", tool: "weather" },
    "December": { task: "Prepare nursery for Rabi (Summer) rice if applicable.", tool: "seed-rate-calculator" }
  },
  "Onion": {
    "January": { task: "Vegetative growth peak — ensure uniform irrigation to prevent splitting.", tool: "irrigation-planner" },
    "February": { task: "Bulb enlargement stage — apply potassium to improve bulb size and quality.", tool: "fertilizer-calc" },
    "March": { task: "Stop irrigation 15 days before harvest to ensure better curing.", tool: "irrigation-planner" },
    "April": { task: "Harvesting and curing — assess market rates for immediate sale vs storage.", tool: "mandi-prices" },
    "May": { task: "Monitor stored onions for rotting; ensure adequate ventilation.", tool: "weather" },
    "June": { task: "Prepare nursery beds for Kharif onion sowing.", tool: "seed-rate-calculator" },
    "July": { task: "Transplant Kharif onions on raised beds to avoid waterlogging.", tool: "irrigation-planner" },
    "August": { task: "Watch for Thrips and Purple Blotch during humid conditions.", tool: "crop-doctor" },
    "September": { task: "Apply final fertilizer dose before bulb formation begins.", tool: "fertilizer-calc" },
    "October": { task: "Harvest Kharif crop and prepare for Rabi nursery.", tool: "mandi-prices" },
    "November": { task: "Sow Rabi onion nursery; protect from initial cold waves.", tool: "weather" },
    "December": { task: "Transplant Rabi onions and apply basal fertilizer dressing.", tool: "fertilizer-calc" }
  },
  "Maize": {
    "January": { task: "Rabi maize cob development — maintain optimal soil moisture.", tool: "irrigation-planner" },
    "February": { task: "Monitor for Fall Armyworm and apply targeted treatments.", tool: "crop-doctor" },
    "March": { task: "Harvesting time — dry cobs thoroughly before shelling.", tool: "weather" },
    "April": { task: "Check local Mandi prices for the best selling opportunity.", tool: "mandi-prices" },
    "May": { task: "Prepare land for Kharif sowing; arrange hybrid seeds.", tool: "seed-rate-calculator" },
    "June": { task: "Sow seeds with the first monsoon showers; apply basal dose.", tool: "fertilizer-calc" },
    "July": { task: "Monitor for Fall Armyworm outbreaks early in growth stage.", tool: "crop-doctor" },
    "August": { task: "Knee-high to tasseling stage — apply crucial nitrogen top dressing.", tool: "fertilizer-calc" },
    "September": { task: "Silking and grain filling — ensure critical irrigation if monsoon fails.", tool: "irrigation-planner" },
    "October": { task: "Harvest Kharif maize and check price trends.", tool: "price-advisor" },
    "November": { task: "Sow Rabi maize; ensure deep placement of fertilizers.", tool: "fertilizer-calc" },
    "December": { task: "Early vegetative growth — monitor weed competition.", tool: "crop-doctor" }
  },
  "Chilli": {
    "January": { task: "Peak harvesting — sort by quality and check current mandi prices.", tool: "mandi-prices" },
    "February": { task: "Dry red chillies properly to prevent aflatoxin contamination.", tool: "weather" },
    "March": { task: "Monitor stored chillies and finalize bulk sales.", tool: "price-advisor" },
    "April": { task: "Deep plough fields and let them solarize to kill pathogens.", tool: "soil-health-tracker" },
    "May": { task: "Start nursery preparation under shade nets for Kharif.", tool: "seed-rate-calculator" },
    "June": { task: "Transplant seedlings; ensure fields have proper drainage.", tool: "irrigation-planner" },
    "July": { task: "Apply top dressing of fertilizers as branching starts.", tool: "fertilizer-calc" },
    "August": { task: "Check for thrips and mites due to humidity variations.", tool: "crop-doctor" },
    "September": { task: "Flowering and fruit set — spray micronutrients to prevent flower drop.", tool: "fertilizer-calc" },
    "October": { task: "First green chilli pickings — monitor market rates.", tool: "mandi-prices" },
    "November": { task: "Watch for powdery mildew and fruit rot as temperatures drop.", tool: "crop-doctor" },
    "December": { task: "Apply potassium to improve red fruit color and pungency.", tool: "fertilizer-calc" }
  },
  "Groundnut": {
    "January": { task: "Rabi groundnut flowering — apply gypsum for pegging.", tool: "fertilizer-calc" },
    "February": { task: "Pegging and pod development — ensure adequate soil moisture.", tool: "irrigation-planner" },
    "March": { task: "Monitor for Tikka disease and rust; apply fungicide if needed.", tool: "crop-doctor" },
    "April": { task: "Harvest Rabi crop when 75% pods mature inside.", tool: "weather" },
    "May": { task: "Check prices and sell dried pods in the mandi.", tool: "mandi-prices" },
    "June": { task: "Select bold kernels for Kharif sowing and treat with rhizobium.", tool: "seed-rate-calculator" },
    "July": { task: "Gypsum application timing — crucial for pod development.", tool: "fertilizer-calc" },
    "August": { task: "Weeding is critical before the pegging stage begins.", tool: "crop-doctor" },
    "September": { task: "Monitor for white grub and leaf miner attacks.", tool: "crop-doctor" },
    "October": { task: "Harvest Kharif crop and ensure pods dry to 8% moisture.", tool: "weather" },
    "November": { task: "Sow Rabi summer groundnut in suitable regions.", tool: "seed-rate-calculator" },
    "December": { task: "Maintain early weed-free environment for Rabi crop.", tool: "crop-doctor" }
  },
  "Soybean": {
    "January": { task: "Review previous season yields and plan crop rotation.", tool: "crop-rotation-planner" },
    "February": { task: "Soil testing recommended to check nutrient depletion.", tool: "soil-health-tracker" },
    "March": { task: "Clean and grade retained seeds for next season.", tool: "seed-rate-calculator" },
    "April": { task: "Deep summer ploughing to manage subsequent weed loads.", tool: "task-reminder" },
    "May": { task: "Procure quality seeds and inoculants before onset of monsoon.", tool: "seed-rate-calculator" },
    "June": { task: "Sow soybean with seed treatment (Rhizobium + Fungicide).", tool: "fertilizer-calc" },
    "July": { task: "Monitor closely for girdle beetle and stem fly damage.", tool: "crop-doctor" },
    "August": { task: "Flowering stage — ensure fields are not waterlogged.", tool: "irrigation-planner" },
    "September": { task: "Pod filling stage requires moisture — arrange life-saving irrigation if dry.", tool: "irrigation-planner" },
    "October": { task: "Harvest crop promptly when leaves turn yellow and pods dry.", tool: "weather" },
    "November": { task: "Check soybean wholesale prices and determine selling strategy.", tool: "price-advisor" },
    "December": { task: "Store harvested beans in dry, aerated conditions.", tool: "weather" }
  },
  "Sugarcane": {
    "January": { task: "Peak harvesting season — supply cane to mills or produce jaggery.", tool: "mandi-prices" },
    "February": { task: "Spring planting window — use recommended stalk sets and basal dose.", tool: "fertilizer-calc" },
    "March": { task: "First hoeing and top dressing of urea for spring planted cane.", tool: "fertilizer-calc" },
    "April": { task: "Frequent irrigation required to manage high evaporation rates.", tool: "irrigation-planner" },
    "May": { task: "Monitor for early shoot borer and manage water stress.", tool: "crop-doctor" },
    "June": { task: "Earth up the cane rows to prevent lodging during monsoons.", tool: "task-reminder" },
    "July": { task: "Watch for red rot symptoms and ensure field drainage.", tool: "crop-doctor" },
    "August": { task: "Final nitrogen application before grand growth phase peaks.", tool: "fertilizer-calc" },
    "September": { task: "Propping / tying of canes to withstand high winds.", tool: "task-reminder" },
    "October": { task: "Stop irrigation 15 days prior to harvest to improve sucrose.", tool: "irrigation-planner" },
    "November": { task: "Autumn planting window opens; prepare fields.", tool: "seed-rate-calculator" },
    "December": { task: "Protect late planted crops from frost and cold injury.", tool: "weather" }
  }
};

const SproutIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 20h10" />
    <path d="M10 20c5.5-5.5.5-16 .5-16" />
    <path d="M10.5 4.5c-.5 5.5-5.5 5.5-5.5 5.5s5.5 0 5.5-5.5z" />
    <path d="M10.5 12.5c2.5 5.5 7.5 5.5 7.5 5.5s-5.5 0-7.5-5.5z" />
  </svg>
);

const CropLeafIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </svg>
);

const WarningIconSVG = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
    <path d="M12 9v4"/>
    <path d="M12 17h.01"/>
  </svg>
);

const CheckboxIcon = ({ checked, priorityColor }: { checked: boolean, priorityColor: string }) => {
  return (
    <div className={`relative flex items-center justify-center w-7 h-7 rounded-full border-2 transition-all duration-300 ${
      checked ? 'bg-green-500 border-green-500' : `bg-white ${priorityColor}`
    }`}>
      {checked && (
        <motion.svg
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="w-4 h-4 text-white" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor" 
          strokeWidth="3"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </motion.svg>
      )}
    </div>
  );
};

const EmptyStateIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22v-9" />
    <path d="M12 13C8 13 5 10 5 6c4 0 7 3 7 7z" />
    <path d="M12 13c4 0 7-3 7-7-4 0-7 3-7 7z" />
    <path d="M4 22h16" />
  </svg>
);

export const DailyTasks: React.FC<DailyTasksProps> = ({ tasks, setTasks, user, onToolClick }) => {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  
  const [title, setTitle] = useState('');
  const [cropCategory, setCropCategory] = useState(user?.aiProfile?.mainCrop || 'General');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<Task['priority']>('Medium');
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  // Suggested Task Logic
  const suggestedTask = useMemo(() => {
    const profile = user?.aiProfile;
    if (!profile) return null;
    const currentMonth = profile.currentMonth || new Date().toLocaleString('en-US', { month: 'long' });
    const c = profile.mainCrop || 'Tomato';
    return TASK_LOOKUP[c]?.[currentMonth] || { task: "Review your farming plans and monitor field conditions carefully this week.", tool: "crop-doctor" };
  }, [user?.aiProfile]);

  const priorityStyles: Record<Task['priority'], string> = {
    High: 'border-red-600',
    Medium: 'border-amber-500',
    Low: 'border-teal-500',
  };

  const activeTasksSorted = pendingTasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const handleToggle = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDelete = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    setOpenDropdownId(null);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      crop: cropCategory,
      dueDate,
      priority,
      completed: false,
    };
    setTasks(prev => [...prev, newTask]);
    setIsAddSheetOpen(false);
    setTitle('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority('Medium');
  };

  const handleAISuggestions = async () => {
    setIsAISuggesting(true);
    try {
      const suggestions = await getAITaskSuggestions([user?.aiProfile?.mainCrop || 'General']);
      if (suggestions && suggestions.length > 0) {
        setTitle(suggestions[0].title);
        setPriority(suggestions[0].priority);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAISuggesting(false);
    }
  };

  const renderRelativeDate = (taskDateStr: string, isCompleted: boolean) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const dueDateObj = new Date(taskDateStr + 'T00:00:00');
    
    const diffTime = dueDateObj.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    if (isCompleted) {
      return <span className="text-gray-400">{dueDateObj.toLocaleDateString('en-CA')}</span>;
    }

    if (diffDays === 0) {
      return <span className="text-amber-600 font-bold">Today</span>;
    } else if (diffDays === 1) {
      return <span className="text-gray-600">Tomorrow</span>;
    } else if (diffDays < 0) {
      return (
        <span className="text-red-600 font-bold flex items-center">
          <WarningIconSVG className="w-3 h-3 mr-1" />
          {Math.abs(diffDays)}d overdue
        </span>
      );
    }
    return <span className="text-gray-600">{dueDateObj.toLocaleDateString('en-CA')}</span>;
  };

  const allCompletedCelebration = pendingTasks.length === 0 && tasks.length > 0;

  return (
    <div className="relative bg-[#fbfaf8] rounded-[16px] shadow-sm p-5 mx-4 border border-[#4A3728]/5 overflow-hidden font-['Plus_Jakarta_Sans'] mb-24">
      {/* Background Texture */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" 
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}
      ></div>

      {/* HEADER */}
      <div className="relative z-10 flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <motion.div 
            animate={{ scale: [1, 1.08, 1] }} 
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="text-green-700"
          >
            <SproutIcon className="w-6 h-6" />
          </motion.div>
          <h2 className="text-2xl font-bold font-['Playfair_Display'] text-green-900 tracking-tight">Your Farm Tasks</h2>
        </div>
        <div className="bg-green-100/80 text-green-800 text-xs font-bold px-3 py-1 rounded-full border border-green-200 shadow-sm">
          {pendingTasks.length} pending
        </div>
      </div>

      <div className="relative z-10 space-y-4">
        
        {/* TOP SECTION: Daily AI Generated Suggestion */}
        {suggestedTask && (
          <div className="mb-2">
            <h3 className="text-[13px] font-bold text-green-800 uppercase tracking-widest mb-3 mt-1 flex items-center">
              <CalendarIcon className="w-4 h-4 mr-2 opacity-80" />
              Your Task for Today
            </h3>
            <div className="bg-gradient-to-r from-green-50 to-[#eef6f0] rounded-[12px] border-l-[4px] border-green-700 p-4 shadow-sm flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-2 items-start mt-0.5">
                  <BrainIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-[14px] font-bold text-gray-800 leading-snug">{suggestedTask.task}</p>
                </div>
                <button 
                  onClick={() => onToolClick(suggestedTask.tool)} 
                  className="flex-shrink-0 bg-green-700 hover:bg-green-800 text-white text-[11px] font-bold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shadow-sm"
                >
                  Take Action
                </button>
              </div>
              <p className="text-[10px] text-green-600/80 font-medium ml-7 uppercase tracking-wider">Suggested for your crop today</p>
            </div>
          </div>
        )}

        {/* MIDDLE SECTION: Personal Tasks */}
        {!allCompletedCelebration ? (
          <div className="space-y-3">
            <AnimatePresence>
              {activeTasksSorted.map(task => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  key={task.id} 
                  className={`bg-white rounded-[10px] border-l-[4px] ${priorityStyles[task.priority]} p-3.5 flex items-start gap-3 shadow-sm border-t border-r border-b border-gray-100 relative`}
                >
                  <button onClick={() => handleToggle(task.id)} className="flex-shrink-0 mt-0.5 focus:outline-none">
                    <CheckboxIcon checked={false} priorityColor={priorityStyles[task.priority]} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-bold text-gray-800 break-words leading-tight">{task.title}</h3>
                    <div className="flex items-center gap-3 mt-1.5 opacity-80">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-gray-600">
                        <CropLeafIcon className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[80px]">{task.crop}</span>
                      </div>
                      <div className="w-[1px] h-3 bg-gray-300"></div>
                      <div className="flex items-center gap-1 text-[11px] font-medium">
                        <CalendarIcon className="w-3.5 h-3.5 text-gray-500" />
                        {renderRelativeDate(task.dueDate, false)}
                      </div>
                    </div>
                  </div>
                  <div className="relative flex-shrink-0">
                    <button onClick={() => setOpenDropdownId(openDropdownId === task.id ? null : task.id)} className="p-1.5 text-gray-400 hover:text-green-700 bg-gray-50 rounded-full transition-colors">
                      <MoreIcon className="w-4 h-4" />
                    </button>
                    {openDropdownId === task.id && (
                      <div className="absolute right-0 mt-1 w-24 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-30">
                        <button onClick={() => handleDelete(task.id)} className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 font-semibold">Delete</button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Empty State */}
            {activeTasksSorted.length === 0 && (
              <div className="bg-white/50 border border-dashed border-green-200 rounded-[12px] p-8 flex flex-col items-center justify-center text-center">
                <EmptyStateIcon className="w-8 h-8 text-green-400/80 mb-2" />
                <p className="text-sm font-semibold text-green-800/60">No tasks yet.</p>
                <p className="text-xs font-medium text-green-700/50 mt-1">Add your first farm task below.</p>
              </div>
            )}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="mt-4">
                <button onClick={() => setShowCompleted(!showCompleted)} className="text-xs font-bold text-gray-500 hover:text-green-700 transition-colors ml-1">
                  {showCompleted ? 'Hide completed' : `Show completed (${completedTasks.length})`}
                </button>
                <AnimatePresence>
                  {showCompleted && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} 
                      animate={{ height: 'auto', opacity: 1 }} 
                      exit={{ height: 0, opacity: 0 }} 
                      className="space-y-2 mt-3 overflow-hidden"
                    >
                      {completedTasks.map(task => (
                        <div key={task.id} className="bg-gray-100/70 rounded-[10px] border-l-[4px] border-gray-300 p-3 flex items-start gap-3">
                          <button onClick={() => handleToggle(task.id)} className="flex-shrink-0 mt-0.5">
                            <CheckboxIcon checked={true} priorityColor={""} />
                          </button>
                          <div className="flex-1 opacity-60 line-through min-w-0">
                            <h3 className="text-[14px] font-semibold text-gray-600 break-words leading-tight">{task.title}</h3>
                            <div className="flex items-center gap-3 mt-1.5">
                              <span className="text-[11px] font-medium text-gray-500">{task.crop}</span>
                              <div className="w-[1px] h-3 bg-gray-300"></div>
                              <div className="text-[11px] font-medium text-gray-500">
                                {new Date(task.dueDate).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-[16px] p-6 text-center text-white shadow-md relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/20 blur-xl rounded-full"></div>
            <motion.div animate={{ rotate: 180 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }} className="w-12 h-12 mx-auto mb-3 bg-white/20 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
            </motion.div>
            <h3 className="font-['Playfair_Display'] font-bold text-2xl mb-1">All done for today!</h3>
            <p className="text-white/90 text-[13px] font-medium">Your farm is in good hands.</p>
            <p className="text-white/70 text-[11px] font-semibold mt-4">Check back tomorrow for new tasks.</p>
          </motion.div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <motion.button 
            whileTap={{ scale: 0.97 }} 
            onClick={() => setIsAddSheetOpen(true)}
            className="w-full bg-[#eef6f0] text-green-800 border border-green-200/60 font-bold hover:bg-green-100 transition-colors py-3.5 rounded-[12px] shadow-sm text-[15px] flex items-center justify-center gap-2"
          >
            <span>+</span> Add Farm Task
          </motion.button>
        </div>
      </div>

      {/* BOTTOM SHEET MODAL */}
      <AnimatePresence>
        {isAddSheetOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAddSheetOpen(false)}
              className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[24px] z-[60] p-6 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] max-h-[90vh] overflow-y-auto font-['Plus_Jakarta_Sans']"
            >
              <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6"></div>
              <h3 className="text-xl font-bold text-gray-800 mb-5 font-['Playfair_Display']">New Farm Task</h3>
              
              <form onSubmit={handleAddTask} className="space-y-5">
                <div>
                  <label className="block text-[13px] font-bold text-gray-600 mb-1.5">Task Title</label>
                  <input type="text" placeholder="What needs to be done on your farm?" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-3.5 border border-gray-200 rounded-[12px] bg-gray-50 focus:ring-2 focus:ring-green-500 focus:bg-white focus:outline-none transition-all placeholder-gray-400 text-[15px] font-medium" required />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-gray-600 mb-1.5">Crop</label>
                    <select value={cropCategory} onChange={e => setCropCategory(e.target.value)} className="w-full p-3.5 border border-gray-200 rounded-[12px] bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 text-[14px] font-medium appearance-none">
                      <option>General</option>
                      {user?.aiProfile?.mainCrop && <option>{user?.aiProfile?.mainCrop}</option>}
                      {["Tomato", "Wheat", "Cotton", "Rice", "Onion", "Maize", "Chilli", "Groundnut", "Soybean", "Sugarcane"]
                        .filter(c => c !== user?.aiProfile?.mainCrop)
                        .map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-gray-600 mb-1.5">Due Date</label>
                    <input type="date" value={dueDate} min={new Date().toISOString().split('T')[0]} onChange={e => setDueDate(e.target.value)} className="w-full p-3.5 border border-gray-200 rounded-[12px] bg-gray-50 text-[14px] font-medium focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-gray-600 mb-1.5">Priority</label>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High'] as const).map(p => {
                      const isActive = priority === p;
                      const activeClasses = 
                        p === 'High' ? 'border-red-500 bg-red-50 text-red-700' :
                        p === 'Medium' ? 'border-amber-500 bg-amber-50 text-amber-700' :
                        'border-teal-500 bg-teal-50 text-teal-700';
                      
                      return (
                        <button key={p} type="button" onClick={() => setPriority(p)} className={`flex-1 py-2.5 rounded-[10px] text-[13px] font-bold transition-all border-2 ${isActive ? activeClasses : 'border-transparent bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                          {p}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-3 pb-4">
                  <button type="button" onClick={handleAISuggestions} disabled={isAISuggesting} className="w-full bg-[#f0f4ff] hover:bg-[#e0e7ff] text-blue-700 font-bold py-3.5 rounded-[12px] transition-colors flex items-center justify-center gap-2 text-[15px]">
                    {isAISuggesting ? <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div> : <><BrainIcon className="w-5 h-5" /> AI Suggest Tasks</>}
                  </button>
                  <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-[12px] shadow-md shadow-green-200 transition-transform active:scale-95 text-[15px]">
                    Add Task
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
