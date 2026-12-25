import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Route, Clock, PlusCircle } from 'lucide-react';

const MyTripsPlaceholder = () => {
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
                  <Route className="w-6 h-6 text-brand-400" /> My Trips
                </h1>
                <p className="text-sm text-slate-400 mt-1">Manage and track your posted truck routes</p>
              </div>

              <button
                disabled
                className="opacity-70 cursor-not-allowed bg-brand-600/50 text-brand-200 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 border border-brand-500/30"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Trip (Stage 2)</span>
              </button>
            </div>

            {/* Empty State Card */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-2xl mx-auto my-12">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No Trips Posted Yet</h3>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                Trip posting and management capabilities will be unlocked in Stage 2 after profile completion.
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

export default MyTripsPlaceholder;
