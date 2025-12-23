import React from 'react';
import {
  Zap,
  ShieldAlert,
  ArrowRight,
  LayoutDashboard,
  BarChart3
} from 'lucide-react';
import { SCENARIOS } from '../data/caseScenarios';

export default function Dashboard({ onSelectScenario, onOpenManager }) {
  return (
    <div className="w-screen h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center justify-center px-10">

      {/* Header */}
      <div className="text-center mb-14">
        <div className="flex justify-center mb-6">
          <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl shadow-lg">
            <LayoutDashboard size={42} className="text-slate-100" />
          </div>
        </div>

        <h1 className="text-4xl font-extrabold text-slate-100 tracking-tight">
          CaseMind AI Workspace
        </h1>
        <p className="text-slate-400 mt-3 text-lg">
          Intelligent workflows and operational insight
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">

        {/* FAST TRACK */}
        <div
          onClick={() => onSelectScenario(SCENARIOS.SIMPLE)}
          className="group cursor-pointer rounded-2xl p-7
            bg-slate-900 border border-slate-800
            shadow-lg shadow-black/40
            hover:bg-slate-800 hover:border-slate-700
            transition-all duration-300 hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6
            bg-green-500/10 group-hover:bg-green-500 transition-colors">
            <Zap size={24} className="text-green-400 group-hover:text-white" />
          </div>

          <h2 className="text-xl font-semibold text-slate-100 mb-2">
            {SCENARIOS.SIMPLE.title}
          </h2>

          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            {SCENARIOS.SIMPLE.desc}
          </p>

          <div className="flex items-center text-green-400 font-semibold text-sm group-hover:translate-x-2 transition-transform">
            Launch Fast Track <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

        {/* DEEP AUDIT */}
        <div
          onClick={() => onSelectScenario(SCENARIOS.COMPLEX)}
          className="group cursor-pointer rounded-2xl p-7
            bg-slate-900 border border-slate-800
            shadow-lg shadow-black/40
            hover:bg-slate-800 hover:border-slate-700
            transition-all duration-300 hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6
            bg-purple-500/10 group-hover:bg-purple-500 transition-colors">
            <ShieldAlert size={24} className="text-purple-400 group-hover:text-white" />
          </div>

          <h2 className="text-xl font-semibold text-slate-100 mb-2">
            {SCENARIOS.COMPLEX.title}
          </h2>

          <p className="text-slate-400 text-sm leading-relaxed mb-8">
            {SCENARIOS.COMPLEX.desc}
          </p>

          <div className="flex items-center text-purple-400 font-semibold text-sm group-hover:translate-x-2 transition-transform">
            Start Deep Audit <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

        {/* MANAGER DASHBOARD */}
        <div
          onClick={onOpenManager}
          className="group cursor-pointer rounded-2xl p-7 relative overflow-hidden
            bg-slate-900 border border-slate-800
            shadow-lg shadow-black/40
            hover:bg-slate-800 hover:border-slate-700
            transition-all duration-300 hover:-translate-y-1"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-bl-full" />

          <div className="relative w-12 h-12 rounded-xl flex items-center justify-center mb-6
            bg-orange-500/10 group-hover:bg-orange-500 transition-colors">
            <BarChart3 size={24} className="text-orange-400 group-hover:text-white" />
          </div>

          <h2 className="relative text-xl font-semibold text-slate-100 mb-2">
            Manager Dashboard
          </h2>

          <p className="relative text-slate-400 text-sm leading-relaxed mb-8">
            Monitor real-time AHT savings, compliance rates, and agent performance.
          </p>

          <div className="relative flex items-center text-orange-400 font-semibold text-sm group-hover:translate-x-2 transition-transform">
            View Analytics <ArrowRight size={16} className="ml-2" />
          </div>
        </div>

      </div>
    </div>
  );
}
