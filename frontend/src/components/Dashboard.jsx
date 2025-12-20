import React from 'react';
import { Zap, ShieldAlert, ArrowRight, LayoutDashboard, BarChart3 } from 'lucide-react';
import { SCENARIOS } from '../data/caseScenarios';

export default function Dashboard({ onSelectScenario, onOpenManager }) {
  return (
    <div className="w-screen h-screen bg-slate-50 flex flex-col items-center justify-center p-10 overflow-hidden">
      
      {/* Hero Section */}
      <div className="text-center mb-12 animate-fade-in-down">
        <div className="flex justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
                <LayoutDashboard size={40} className="text-white" />
            </div>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">CaseMind AI Workspace</h1>
        <p className="text-slate-500 text-lg">Select a workflow or view analytics.</p>
      </div>

      {/* Grid Container - Adjusted max-width and columns for 3 cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full px-4">
        
        {/* CARD 1: SIMPLE (Fast Track) */}
        <div 
          onClick={() => onSelectScenario(SCENARIOS.SIMPLE)}
          className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl border border-slate-200 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mb-5 group-hover:bg-green-600 transition-colors duration-300">
            <Zap size={24} className="text-green-600 group-hover:text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">{SCENARIOS.SIMPLE.title}</h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">{SCENARIOS.SIMPLE.desc}</p>
          <div className="flex items-center text-green-600 text-sm font-bold group-hover:translate-x-2 transition-transform">
            Launch Fast Track <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

        {/* CARD 2: COMPLEX (Audit) */}
        <div 
          onClick={() => onSelectScenario(SCENARIOS.COMPLEX)}
          className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl border border-slate-200 cursor-pointer transition-all hover:-translate-y-1 group"
        >
          <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mb-5 group-hover:bg-purple-600 transition-colors duration-300">
            <ShieldAlert size={24} className="text-purple-600 group-hover:text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">{SCENARIOS.COMPLEX.title}</h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">{SCENARIOS.COMPLEX.desc}</p>
          <div className="flex items-center text-purple-600 text-sm font-bold group-hover:translate-x-2 transition-transform">
            Start Deep Audit <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

        {/* CARD 3: MANAGER DASHBOARD (New) */}
        <div 
          onClick={onOpenManager}
          className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl border border-slate-200 cursor-pointer transition-all hover:-translate-y-1 group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-orange-100 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>
          
          <div className="bg-orange-100 w-12 h-12 rounded-full flex items-center justify-center mb-5 group-hover:bg-orange-500 transition-colors duration-300 relative z-10">
            <BarChart3 size={24} className="text-orange-600 group-hover:text-white" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2 relative z-10">Manager Dashboard</h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed relative z-10">
            Monitor real-time AHT savings, compliance rates, and agent feedback loops.
          </p>
          <div className="flex items-center text-orange-600 text-sm font-bold group-hover:translate-x-2 transition-transform relative z-10">
            View Analytics <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

      </div>
    </div>
  );
}