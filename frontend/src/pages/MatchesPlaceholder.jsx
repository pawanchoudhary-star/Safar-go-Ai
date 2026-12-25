import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { PackageCheck, Sparkles, Cpu } from 'lucide-react';

const MatchesPlaceholder = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-8 max-w-7xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-5">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <PackageCheck className="w-6 h-6 text-emerald-400" /> AI Return Load Matches
                </h1>
                <p className="text-sm text-slate-400 mt-1">Smart matching engine for zero deadhead miles</p>
              </div>

              <div className="flex items-center space-x-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Powered</span>
              </div>
            </div>

            {/* Empty State Card */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-2xl mx-auto my-12">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                <Cpu className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Automated Match Engine Shell</h3>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                Algorithmic return load matching based on route timing, truck capacity, and payout will be integrated in Stage 2.
              </p>
              <span className="mt-6 px-3.5 py-1.5 rounded-full bg-slate-800 text-slate-400 text-xs font-mono border border-slate-700">
                Stage 2 Placeholder Section
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MatchesPlaceholder;
