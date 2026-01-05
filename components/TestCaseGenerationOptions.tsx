
import React from 'react';
import { Button } from './common/Button';
import { ArrowLeft, Zap, Cpu, Sparkles, ShieldCheck, Send } from 'lucide-react';

interface TestCaseGenerationOptionsProps {
  onGenerate: (count: 10 | 500 | 1000 | 'auto') => void;
  onBack: () => void;
}

export const TestCaseGenerationOptions: React.FC<TestCaseGenerationOptionsProps> = ({ onGenerate, onBack }) => {
  return (
    <div className="max-w-7xl mx-auto space-y-16 py-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl sm:text-5xl font-orbitron font-black text-white uppercase tracking-tighter glow-text">
          Initialization Capacity
        </h2>
        <p className="text-slate-500 max-w-xl mx-auto font-mono text-xs leading-relaxed uppercase tracking-[0.2em]">
          Configure the neural depth for requirement synthesis.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Sprint Mode */}
        <div 
          onClick={() => onGenerate(10)}
          className="group relative cursor-pointer glass-panel p-8 rounded-[2rem] border border-slate-800/50 hover:border-sky-400/50 transition-all duration-500 flex flex-col items-center gap-6 text-center"
        >
          <div className="p-5 bg-sky-500/10 rounded-2xl border border-sky-500/20 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_20px_rgba(14,165,233,0.2)]">
            <Send className="w-10 h-10 text-sky-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-orbitron font-black text-white group-hover:text-sky-300 transition-colors">10 Nodes</h3>
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-relaxed">
              Quick Scan mode for rapid logic verification and prototyping.
            </p>
          </div>
          <div className="mt-auto w-full">
            <Button variant="outline" size="small" className="w-full group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-500">Rapid Scan</Button>
          </div>
        </div>

        {/* Rapid Mode */}
        <div 
          onClick={() => onGenerate(500)}
          className="group relative cursor-pointer glass-panel p-8 rounded-[2rem] border border-slate-800/50 hover:border-sky-500/50 transition-all duration-500 flex flex-col items-center gap-6 text-center"
        >
          <div className="p-5 bg-sky-500/10 rounded-2xl border border-sky-500/20 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_25px_rgba(14,165,233,0.3)]">
            <Zap className="w-10 h-10 text-sky-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-orbitron font-black text-white group-hover:text-sky-300 transition-colors">500 Nodes</h3>
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-relaxed">
              Standard logic validation suite optimized for rapid feedback loops.
            </p>
          </div>
          <div className="mt-auto w-full">
            <Button variant="outline" size="small" className="w-full group-hover:bg-sky-500 group-hover:text-white group-hover:border-sky-500">Initialize</Button>
          </div>
        </div>

        {/* Deep Mode */}
        <div 
          onClick={() => onGenerate(1000)}
          className="group relative cursor-pointer glass-panel p-8 rounded-[2rem] border border-slate-800/50 hover:border-indigo-500/50 transition-all duration-500 flex flex-col items-center gap-6 text-center"
        >
          <div className="p-5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_25px_rgba(99,102,241,0.3)]">
            <Cpu className="w-10 h-10 text-indigo-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-orbitron font-black text-white group-hover:text-indigo-300 transition-colors">1000 Nodes</h3>
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-relaxed">
              Comprehensive logic matrix with high-density edge-case detection.
            </p>
          </div>
          <div className="mt-auto w-full">
            <Button variant="outline" size="small" className="w-full group-hover:bg-indigo-500 group-hover:text-white group-hover:border-indigo-500">Initialize</Button>
          </div>
        </div>

        {/* Autonomous Mode */}
        <div 
          onClick={() => onGenerate('auto')}
          className="group relative cursor-pointer glass-panel p-8 rounded-[2rem] border border-emerald-500/30 hover:border-emerald-500/60 transition-all duration-500 flex flex-col items-center gap-6 text-center bg-emerald-500/5"
        >
          <div className="p-5 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]">
            <Sparkles className="w-10 h-10 text-emerald-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-orbitron font-black text-emerald-300 transition-colors">Autonomous</h3>
            <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-relaxed">
              AI-driven synthesis determining exact density for 100% logic coverage.
            </p>
          </div>
          <div className="mt-auto w-full">
            <Button variant="primary" size="small" className="w-full bg-emerald-600 hover:bg-emerald-500 border-none shadow-[0_0_15px_rgba(16,185,129,0.3)]">Let AI Decide</Button>
          </div>
          {/* Status Badge */}
          <div className="absolute top-4 right-4 flex items-center gap-1 text-[7px] font-black text-emerald-400 uppercase tracking-widest border border-emerald-500/30 px-2 py-0.5 rounded-full bg-black/40">
            <ShieldCheck size={8} /> Precision Max
          </div>
        </div>
      </div>

       <div className="pt-10 flex justify-center">
        <Button onClick={onBack} variant="ghost" className="text-slate-500 hover:text-white">
          <ArrowLeft size={16} className="mr-3" /> Re-scan Requirements
        </Button>
      </div>
    </div>
  );
};
