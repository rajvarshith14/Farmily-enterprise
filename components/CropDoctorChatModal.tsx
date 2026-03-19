import React, { useState, useRef, useEffect } from 'react';
import { CameraIcon, BackArrowIcon, CropDoctorIcon, UpArrowIcon, MicrophoneIcon } from './Icons';
import { createChatSession, sendMessageToGemini } from '../services/geminiService';
import { Message } from '../types';
import { CropClinicModal } from './CropClinicModal';

interface CropDoctorChatModalProps {
  onClose: () => void;
}

export const CropDoctorChatModal: React.FC<CropDoctorChatModalProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: 'Namaste! I am your Crop Doctor. Ask me anything about your crops, diseases, or farming practices. If you have a sick plant, you can use the "Farm Clinic" button above to scan it!' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const chatSession = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Clinic States
  const [showClinic, setShowClinic] = useState(false);

  const LEARNING_CHIPS = [
    "What is the best fertilizer for tomatoes?",
    "How to prevent leaf curl virus?",
    "When should I water my paddy?",
    "Organic pest control tips"
  ];

  useEffect(() => {
    const instruction = `You are the Crop Doctor, an expert, friendly agricultural assistant for Indian farmers. 
    You provide accurate, short, actionable advice on crop diseases, pests, and general farming. 
    Use empathy, local context (mentioning India-relevant crops and seasons when appropriate), 
    and keep answers below 4-5 sentences. Avoid formatting like **bold** to keep it natural.`;
    chatSession.current = createChatSession(instruction);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
    }
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isTyping) return;
    const userMsg: Message = { id: Date.now().toString(), text, role: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      if (chatSession.current) {
        const response = await sendMessageToGemini(chatSession.current, text);
        setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: response, role: 'model' }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: "Sorry, I am having trouble connecting.", role: 'model' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleChipClick = (chip: string) => {
    handleSend(chip);
  };

  return (
    <div className="fixed inset-0 bg-white z-[1050] flex flex-col font-['Poppins'] animate-fade-in">

      {/* Header */}
      <header className="bg-gradient-to-r from-teal-700 to-emerald-600 p-4 flex items-center justify-between shadow-md text-white z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/20 transition-colors">
            <BackArrowIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-white p-1.5 rounded-full flex items-center justify-center">
              <CropDoctorIcon className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">Crop Doctor</h2>
              <p className="text-[10px] text-emerald-100 font-medium">Always online</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsVoiceActive(!isVoiceActive)}
            className={`p-2 rounded-full transition-colors ${isVoiceActive ? 'bg-red-500 text-white animate-pulse' : 'bg-white/20 text-white hover:bg-white/30'}`}
            title="Toggle Voice Mode"
          >
            <MicrophoneIcon className="w-5 h-5" />
          </button>
          {/* Embedded Clinic Button */}
          <button
            onClick={() => setShowClinic(true)}
            className="bg-white text-emerald-700 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5 hover:bg-emerald-50 active:scale-95 transition-all"
          >
            <CameraIcon className="w-4 h-4" />
            Farm Clinic
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 bg-slate-50 relative pb-32" ref={scrollRef}>
        <div className="space-y-4 max-w-3xl mx-auto">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl shadow-sm text-sm ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-1.5 h-11">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Input Area */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-3 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-10 flex flex-col gap-3">
        {/* Learning Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 px-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap pt-1">Learn:</span>
          {LEARNING_CHIPS.map(chip => (
            <button
              key={chip}
              onClick={() => handleChipClick(chip)}
              className="bg-teal-50 border border-teal-100 text-teal-700 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap hover:bg-teal-100 active:scale-95 transition-all"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 max-w-3xl mx-auto w-full">
          <button
            onClick={() => setShowClinic(true)}
            className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"
          >
            <CameraIcon className="w-5 h-5" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask your farming questions..."
            className="flex-1 bg-slate-100 p-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-emerald-500 text-sm w-full"
          />
          <button
            onClick={() => handleSend()}
            className={`p-3 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center ${input.trim() ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-emerald-100 text-emerald-400 cursor-not-allowed'}`}
            disabled={!input.trim()}
          >
            <UpArrowIcon className="w-5 h-5 rotate-90" />
          </button>
        </div>
      </footer>

      {/* ----------------- FARM CLINIC OVERLAY ----------------- */}
      {showClinic && (
        <CropClinicModal
          onClose={() => setShowClinic(false)}
          onDiscussWithDoctor={(text) => {
            setShowClinic(false);
            handleSend(text);
          }}
        />
      )}
    </div>
  );
};
