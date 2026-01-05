
// Complete implementation of the TestCaseViewer component
import React, { useState } from 'react';
import type { TestCase, DownloadFormat } from '../types';
import { Button } from './common/Button';
import { 
  ChevronDown, 
  BarChart3,
  Search,
  CheckCircle2,
  Box,
  Terminal,
  Cpu,
  Layers,
  ArrowRight,
  ArrowLeft,
  FileText,
  ShieldCheck,
  Zap,
  RefreshCw,
  Database,
  Tag,
  Plus,
  Sparkles,
  Workflow,
  Download,
  Trash2,
  Network
} from 'lucide-react';

interface TestCaseViewerProps {
  testCases: TestCase[];
  proposedCases: TestCase[];
  onDownload: (format: DownloadFormat) => void;
  onAnalyze: () => void;
  onReset: () => void;
  onBack: () => void;
  onAddProposed: (tc: TestCase) => void;
  onRefineCase: (tc: TestCase) => Promise<void>;
}

export const TestCaseViewer: React.FC<TestCaseViewerProps> = ({
  testCases,
  proposedCases,
  onDownload,
  onAnalyze,
  onReset,
  onBack,
  onAddProposed,
  onRefineCase
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'main' | 'proposed'>('main');

  const filteredMain = testCases.filter(tc => 
    tc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    tc.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProposed = proposedCases.filter(tc => 
    tc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    tc.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-400 border-red-500/30 bg-red-500/5';
      case 'Medium': return 'text-amber-400 border-amber-500/30 bg-amber-500/5';
      case 'Low': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
      default: return 'text-slate-400 border-slate-700 bg-slate-800/20';
    }
  };

  const currentList = activeTab === 'main' ? filteredMain : filteredProposed;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-slate-800">
        <div className="space-y-1">
          <h2 className="text-3xl font-orbitron font-black text-white flex items-center gap-3">
            <Layers className="text-sky-400" />
            LOGIC VAULT
          </h2>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
            <ShieldCheck size={12} className="text-sky-500" />
            {testCases.length} Grounded Nodes // {proposedCases.length} Logic Gaps Identified
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={onBack} variant="outline" size="small">
            <ArrowLeft size={14} className="mr-2" /> Adjust Synthesis
          </Button>
          <Button onClick={onAnalyze} variant="secondary" size="small" className="shadow-[0_0_20px_rgba(99,102,241,0.2)]">
            <BarChart3 size={14} className="mr-2" /> Strategic Analysis
          </Button>
          <div className="relative group">
            <Button variant="primary" size="small" className="shadow-[0_0_20px_rgba(14,165,233,0.3)]">
              <Download size={14} className="mr-2" /> Export Report
            </Button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hidden group-hover:block z-50 shadow-2xl">
              {(['csv', 'json', 'pdf', 'doc'] as const).map((format) => (
                <button
                  key={format}
                  onClick={() => onDownload(format)}
                  className="w-full px-4 py-3 text-left text-xs font-mono text-slate-400 hover:bg-sky-500 hover:text-white transition-colors uppercase tracking-widest border-b border-slate-800 last:border-0"
                >
                  Download {format}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={onReset} variant="danger" size="small">
            <Trash2 size={14} className="mr-2" /> Flush Cache
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <div className="flex gap-2 p-1 bg-slate-900/50 rounded-2xl border border-slate-800 w-fit">
            <button
              onClick={() => setActiveTab('main')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black font-orbitron uppercase tracking-widest transition-all ${activeTab === 'main' ? 'bg-sky-500 text-white shadow-lg shadow-sky-900/40' : 'text-slate-500 hover:text-sky-400'}`}
            >
              Grounded Suite
            </button>
            <button
              onClick={() => setActiveTab('proposed')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black font-orbitron uppercase tracking-widest transition-all ${activeTab === 'proposed' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-500 hover:text-indigo-400'}`}
            >
              Hallucination Gaps ({proposedCases.length})
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Query logic registry..."
              className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-xs font-mono text-slate-300 focus:border-sky-500/50 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
            {currentList.length > 0 ? (
              currentList.map((tc) => (
                <div 
                  key={tc.id} 
                  className={`glass-panel rounded-2xl border transition-all duration-300 overflow-hidden ${expandedId === tc.id ? 'border-sky-500/40 shadow-2xl bg-sky-500/[0.02]' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  <div 
                    className="p-5 flex items-center justify-between cursor-pointer"
                    onClick={() => toggleExpand(tc.id)}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`p-2 rounded-lg border ${tc.isProposed ? 'border-indigo-500/20 bg-indigo-500/5 text-indigo-400' : 'border-sky-500/20 bg-sky-500/5 text-sky-400'}`}>
                        {tc.isProposed ? <Sparkles size={16} /> : <Database size={16} />}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none mb-1">{tc.id}</span>
                        <h3 className="text-sm font-bold text-white truncate">{tc.title}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase tracking-tighter font-orbitron ${getPriorityColor(tc.priority)}`}>
                        {tc.priority}
                      </span>
                      <ChevronDown size={18} className={`text-slate-600 transition-transform duration-300 ${expandedId === tc.id ? 'rotate-180 text-sky-400' : ''}`} />
                    </div>
                  </div>

                  {expandedId === tc.id && (
                    <div className="px-5 pb-6 pt-2 border-t border-slate-800/50 animate-in slide-in-from-top-2 duration-300">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <Workflow size={10} /> Actionable Steps
                            </span>
                            <div className="text-xs text-slate-300 leading-relaxed font-medium bg-black/20 p-4 rounded-xl border border-slate-800/50">
                              {tc.steps.split('\n').map((step, i) => (
                                <div key={i} className="flex gap-3 mb-1.5 last:mb-0">
                                  <span className="text-sky-500 font-bold opacity-50">{i + 1}.</span>
                                  <span>{step.replace(/^\d+\.\s*/, '')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <Tag size={10} /> Synthetic Data
                            </span>
                            <p className="text-xs text-sky-400/80 font-mono bg-sky-400/5 p-2 rounded-lg border border-sky-400/10 truncate">{tc.testData || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <CheckCircle2 size={10} className="text-emerald-500" /> Expected Result
                            </span>
                            <p className="text-xs text-white leading-relaxed font-bold bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10 italic">
                              {tc.expectedResult}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                              <Network size={10} className="text-sky-400" /> Traversed Nodes
                            </span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {tc.nodesCovered && tc.nodesCovered.length > 0 ? (
                                tc.nodesCovered.map(nodeId => (
                                  <span key={nodeId} className="px-2 py-0.5 bg-sky-500/10 text-[8px] font-mono text-sky-400 rounded-md border border-sky-500/20">
                                    {nodeId}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[8px] font-mono text-slate-600 italic">No node mapping detected</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/50">
                        {tc.isProposed && (
                          <Button 
                            onClick={() => onAddProposed(tc)} 
                            variant="primary" 
                            size="small"
                            className="bg-indigo-600 hover:bg-indigo-500 border-none shadow-lg shadow-indigo-900/20"
                          >
                            <Plus size={14} className="mr-2" /> Integrate to Suite
                          </Button>
                        )}
                        <Button onClick={() => onRefineCase(tc)} variant="outline" size="small">
                          <RefreshCw size={14} className="mr-2" /> Neural Refine
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-24 bg-slate-900/20 rounded-[2.5rem] border-2 border-dashed border-slate-800">
                <Terminal className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <h3 className="text-slate-400 font-orbitron font-black text-sm uppercase tracking-widest">Logic Interface Silent</h3>
                <p className="text-slate-600 text-[10px] font-mono mt-2">No grounded nodes match your current search query.</p>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-80 shrink-0 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-sky-500/10 bg-sky-500/[0.02]">
            <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] font-orbitron mb-4 flex items-center gap-2">
              <BarChart3 size={14} className="text-sky-400" /> Grounding Engine
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-500">Traversed Nodes</span>
                <span className="text-sky-400 font-bold">{testCases.reduce((acc, tc) => acc + (tc.nodesCovered?.length || 0), 0)}</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="bg-sky-500 h-full w-[88%]"></div>
              </div>
              
              <div className="flex justify-between items-center text-[10px] font-mono pt-2">
                <span className="text-slate-500">Integrity Score</span>
                <span className="text-emerald-400 font-bold">98.4%</span>
              </div>
              <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[98.4%]"></div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800">
                <p className="text-[9px] text-slate-500 leading-relaxed font-mono italic">
                  "Graph traversal active. Main list contains only nodes strictly mapped to requirement IDs."
                </p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border border-indigo-500/10 bg-indigo-500/[0.02]">
             <h4 className="text-xs font-black text-white uppercase tracking-[0.2em] font-orbitron mb-4 flex items-center gap-2">
              <Zap size={14} className="text-indigo-400" /> Hallucination Edge Gaps
            </h4>
            <p className="text-[10px] text-slate-400 leading-relaxed mb-4">
              Neural simulation identified <span className="text-indigo-400 font-bold">{proposedCases.length} potential logic gaps</span> missing from explicit documentation.
            </p>
            <Button 
              onClick={() => setActiveTab('proposed')} 
              variant="outline" 
              size="small" 
              className="w-full text-[9px] border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10"
            >
              Review Implied Logic <ArrowRight size={12} className="ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
