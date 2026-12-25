export function ScrollIndicator() {
  return (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center">
      <div className="w-[1px] h-10 bg-white/20 relative overflow-hidden mb-3">
        <div className="w-[3px] h-[3px] bg-white rounded-full absolute left-1/2 -translate-x-1/2 animate-scroll-dot" />
      </div>
      <span className="text-[10px] tracking-[0.3em] uppercase text-white/30 font-jakarta">
        Scroll to explore
      </span>
    </div>
  );
}
