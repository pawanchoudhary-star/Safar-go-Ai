import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { Smartphone, Sparkles, ShieldCheck, Truck, Route, Radio, Bell } from 'lucide-react';

const MobilePreview = () => {
  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1 max-w-7xl w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-6 lg:p-8 space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                  Coming Soon — BackLoad AI Mobile App
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-[#4F63F0] border border-indigo-200">
                  Planned — Phase 2
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Visual roadmap preview of the native mobile experience for truck owners and drivers
              </p>
            </div>
          </div>

          {/* Main Grid: Phone Mockup + Features */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center pt-4">
            
            {/* Left Column: Phone Frame Mockup */}
            <div className="flex justify-center">
              <div className="relative w-72 h-[550px] bg-[#0F172A] rounded-[42px] p-3 shadow-2xl border-4 border-slate-700 ring-1 ring-slate-900">
                
                {/* Camera Notch */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-4 bg-[#0F172A] rounded-full z-20 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-slate-800 mr-2"></div>
                  <div className="w-2 h-2 rounded-full bg-slate-800"></div>
                </div>

                {/* Screen Content */}
                <div className="w-full h-full bg-[#F7F8FA] rounded-[34px] overflow-hidden pt-8 px-3 pb-3 flex flex-col space-y-3 font-sans text-left relative">
                  
                  {/* Mobile Top Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div className="flex items-center space-x-1">
                      <div className="w-6 h-6 rounded bg-[#4F63F0] flex items-center justify-center text-white font-bold text-[10px]">
                        <Truck className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold text-[#0F172A]">BackLoad</span>
                    </div>
                    <Bell className="w-4 h-4 text-slate-500" />
                  </div>

                  {/* Mobile Greeting */}
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">Hi, Rahul 👋</h4>
                    <p className="text-[10px] text-[#64748B]">2 active dispatches live</p>
                  </div>

                  {/* Compact Mobile Stats */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-[9px] text-[#64748B] block">AI Matches</span>
                      <strong className="text-xs text-[#16A34A]">8 Found</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-[9px] text-[#64748B] block">GPS Feed</span>
                      <strong className="text-xs text-[#4F63F0]">Active</strong>
                    </div>
                  </div>

                  {/* Mobile Match Card */}
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#0F172A]">Jaipur ➔ Delhi</span>
                      <span className="text-[9px] font-bold text-[#16A34A] bg-emerald-50 px-1 rounded">95%</span>
                    </div>
                    <p className="text-[9px] text-slate-500">Singh Transport • 12 Tons</p>
                    <button className="w-full py-1 bg-[#4F63F0] text-white text-[9px] font-semibold rounded-lg">
                      Chat & Confirm
                    </button>
                  </div>

                  {/* Mobile Map Preview */}
                  <div className="flex-1 bg-slate-200 rounded-xl overflow-hidden relative flex items-center justify-center border border-slate-300">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-emerald-100 opacity-60"></div>
                    <div className="relative z-10 flex items-center space-x-1 bg-white/90 px-2 py-1 rounded-full text-[9px] font-bold text-[#0F172A] shadow-xs">
                      <Radio className="w-3 h-3 text-[#16A34A] animate-pulse" />
                      <span>Live GPS Track</span>
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Right Column: Roadmap Details */}
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-3">
                <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Upcoming Mobile Features (Phase 2 Roadmap)
                </h3>
                <ul className="space-y-2 text-xs text-[#64748B] list-disc list-inside leading-relaxed">
                  <li><strong>Driver One-Tap GPS Broadcasting:</strong> Background location sync with zero manual effort.</li>
                  <li><strong>Push Notifications:</strong> Instant alerts when high-compatibility return loads are posted.</li>
                  <li><strong>In-App Voice & Messaging:</strong> Direct chat between fleet owners on highway corridors.</li>
                  <li><strong>Digital Proof of Delivery (POD):</strong> Photo upload for instant billing clearance.</li>
                </ul>
              </div>
            </div>

          </div>

        </main>
      </div>
    </div>
  );
};

export default MobilePreview;
