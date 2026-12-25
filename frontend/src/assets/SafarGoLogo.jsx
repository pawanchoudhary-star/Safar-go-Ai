import React from 'react';

export const SafarGoIcon = ({ className = 'w-11 h-11' }) => {
  return (
    <div
      className={`${className} rounded-full bg-[#03060B] border-2 border-amber-500/50 shadow-[0_0_20px_-4px_rgba(245,158,11,0.45)] flex items-center justify-center overflow-hidden p-1 relative group-hover:border-amber-400 group-hover:shadow-[0_0_26px_-2px_rgba(245,158,11,0.65)] transition-all duration-300 flex-shrink-0`}
    >
      <img
        src="/safargo-logo.png"
        alt="SAFARGO - Har Safar Har Dagar"
        className="w-full h-full object-contain rounded-full"
      />
    </div>
  );
};

const SafarGoLogo = ({ className = '', showTagline = true }) => {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <SafarGoIcon className="w-14 h-14" />
      <div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-extrabold tracking-wide text-white leading-none">
            SAFAR<span className="text-amber-400">GO</span>
          </span>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
            LOGISTICS AI
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] font-medium text-slate-400 block mt-0.5">
            Har safar Har dagar
          </span>
        )}
      </div>
    </div>
  );
};

export default SafarGoLogo;
