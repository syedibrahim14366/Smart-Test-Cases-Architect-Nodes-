
import React, { useState, useCallback, useEffect } from 'react';
import { SrsInputForm } from './components/SrsInputForm';
import { TestCaseGenerationOptions } from './components/TestCaseGenerationOptions';
import { TestCaseViewer } from './components/TestCaseViewer';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { ScenarioMapper } from './components/ScenarioMapper';
import { WelcomeModal } from './components/WelcomeModal';
import { Spinner } from './components/common/Spinner';
import { generateTestCases, analyzeTestSuite, extractScenarios, refineTestCase, extractRequirementNodes } from './services/geminiService';
import { downloadFile } from './services/downloadService';
import type { TestCase, DownloadFormat, RequirementSource, AnalysisData, ExpectedScenario, RequirementNode } from './types';
import { AlertTriangle, BrainCircuit, Cpu, Zap, Activity, ShieldCheck, Brain, Clock, ShieldAlert, WifiOff, Key, ServerCrash } from 'lucide-react';
import { Button } from './components/common/Button';

type AppStage = 'srsInput' | 'mappingScenarios' | 'selectCount' | 'displayResults' | 'analysisView';
type ErrorType = 'quota' | 'safety' | 'network' | 'auth' | 'server' | 'generic';

interface AppError {
  message: string;
  isQuota: boolean;
  type: ErrorType;
}

const App: React.FC = () => {
  const [appStage, setAppStage] = useState<AppStage>('srsInput');
  const [reqSource, setReqSource] = useState<RequirementSource | null>(null);
  const [reqNodes, setReqNodes] = useState<RequirementNode[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [proposedCases, setProposedCases] = useState<TestCase[]>([]);
  const [scenarios, setScenarios] = useState<ExpectedScenario[]>([]);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [targetCount, setTargetCount] = useState<number | 'auto'>(0);
  const [error, setError] = useState<AppError | null>(null);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);

  useEffect(() => {
    if (appStage === 'displayResults' && (!testCases || testCases.length === 0) && !isLoading) {
      setAppStage('srsInput');
    }
  }, [appStage, testCases, isLoading]);

  const handleError = (err: any, fallbackMessage: string) => {
    console.error("System Error Captured:", err);
    let message = err instanceof Error ? err.message : fallbackMessage;
    let isQuota = false;
    let type: ErrorType = 'generic';

    const errorString = (typeof err === 'string' ? err : JSON.stringify(err)).toLowerCase() + (err?.message?.toLowerCase() || "");

    if (errorString.includes('429') || errorString.includes('quota')) {
      message = "Neural Capacity Exhausted (429). The Neural Agent Model Free Tier quota has been reached. Please wait 60 seconds.";
      isQuota = true;
      type = 'quota';
    } else if (errorString.includes('network') || errorString.includes('fetch')) {
      type = 'network';
    }

    setError({ message, isQuota, type });
  };

  const handleRequirementSubmit = useCallback(async (source: RequirementSource) => {
    setReqSource(source);
    setIsLoading(true);
    setAppStage('mappingScenarios');
    setError(null);
    try {
      const [extractedScenarios, nodes] = await Promise.all([
        extractScenarios(source),
        extractRequirementNodes(source)
      ]);
      setScenarios(extractedScenarios);
      setReqNodes(nodes);
    } catch (err) {
      handleError(err, "Requirement mapping failed. Re-initializing link.");
      setAppStage('selectCount');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleProceedToGeneration = useCallback(() => {
    setAppStage('selectCount');
  }, []);

  const handleGenerateTestCases = useCallback(async (count: 10 | 500 | 1000 | 'auto') => {
    setIsLoading(true);
    setProgress(0);
    setTargetCount(count);
    setError(null);
    try {
      const { main, proposed } = await generateTestCases(reqSource!, reqNodes, count, (c) => setProgress(c));
      setTestCases(main);
      setProposedCases(proposed);
      setAppStage('displayResults');
    } catch (err) {
      handleError(err, "Neural link failure during generation.");
      setAppStage('srsInput');
    } finally {
      setIsLoading(false);
    }
  }, [reqSource, reqNodes]);

  const handleAddProposed = useCallback((tc: TestCase) => {
    setProposedCases(prev => prev.filter(item => item.id !== tc.id));
    setTestCases(prev => [...prev, { ...tc, isProposed: false }]);
  }, []);

  const handleRefineCase = useCallback(async (tc: TestCase) => {
    if (!reqSource) return;
    setIsLoading(true);
    try {
      const refined = await refineTestCase(tc, reqSource);
      if (tc.isProposed) {
        setProposedCases(prev => prev.map(item => item.id === tc.id ? refined : item));
      } else {
        setTestCases(prev => prev.map(item => item.id === tc.id ? refined : item));
      }
    } catch (err) {
      handleError(err, "Refinement synthesis failed.");
    } finally {
      setIsLoading(false);
    }
  }, [reqSource]);

  const handleAnalyzeSuite = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const analysis = await analyzeTestSuite(reqSource!, testCases);
      setAnalysisData(analysis);
      setAppStage('analysisView');
    } catch (err) {
      handleError(err, "Strategic analysis synthesis failed.");
    } finally {
      setIsLoading(false);
    }
  }, [testCases, reqSource]);

  const handleDownload = useCallback((format: DownloadFormat) => {
    const sourceInfo = reqSource?.type === 'text' ? reqSource.content : `Doc: ${reqSource?.fileName}`;
    downloadFile(testCases, format, sourceInfo, analysisData || undefined);
  }, [testCases, reqSource, analysisData]);

  const handleReset = useCallback(() => {
    setAppStage('srsInput');
    setReqSource(null);
    setReqNodes([]);
    setTestCases([]);
    setProposedCases([]);
    setScenarios([]);
    setAnalysisData(null);
    setIsLoading(false);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8 pt-12 sm:pt-24 pb-20 overflow-x-hidden">
      <WelcomeModal isOpen={isWelcomeOpen} onClose={() => setIsWelcomeOpen(false)} />
      
      <header className="w-full max-w-5xl mb-16 text-center flex flex-col items-center z-10">
        <div className="inline-flex items-center space-x-3 mb-8 bg-sky-500/10 px-8 py-3 rounded-full border border-sky-500/30 backdrop-blur-2xl shadow-[0_0_30px_rgba(14,165,233,0.15)] animate-in fade-in zoom-in duration-700">
          <BrainCircuit className="w-6 h-6 text-sky-400 animate-pulse" />
          <span className="text-sky-300 text-[11px] font-bold tracking-[0.4em] uppercase font-orbitron">Neural Interface Active</span>
        </div>
        
        <h1 className="text-5xl sm:text-8xl font-orbitron font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-sky-500 mb-6 glow-text animate-in fade-in slide-in-from-top duration-1000">
          LeanISTQB <span className="text-sky-500">TestGen</span>
        </h1>
        
        <p className="text-slate-400 max-w-3xl text-sm sm:text-xl font-medium tracking-wide leading-relaxed font-mono opacity-90 animate-in fade-in duration-1000 delay-300">
          Precision-engineered test nodes using <span className="text-sky-400">Node-Graph Traversal</span>.
        </p>
      </header>

      {error && (
        <div className="w-full max-w-2xl border-2 border-red-500/30 bg-red-950/40 px-8 py-6 rounded-[2rem] mb-12 flex items-center gap-6 backdrop-blur-3xl animate-in zoom-in duration-500 relative transition-all text-red-100">
           <AlertTriangle size={36} className="text-red-500" />
           <p className="text-sm font-mono opacity-90 leading-relaxed">{error.message}</p>
           <Button onClick={() => setError(null)} variant="outline" size="small" className="ml-auto">OK</Button>
        </div>
      )}
      
      <main className="w-full max-w-6xl glass-panel rounded-[3rem] p-1 sm:p-1 overflow-hidden transition-all duration-700">
        <div className="relative p-8 sm:p-16 min-h-[550px]">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-32 animate-in fade-in duration-500">
              <Spinner size="large" className="text-sky-400" />
              <h3 className="text-white text-4xl font-orbitron font-black tracking-[0.2em] uppercase glow-text mt-14 mb-6 text-center">
                Processing Neural Graph
              </h3>
              <div className="mt-8 w-full max-w-lg bg-slate-900 rounded-full h-3 overflow-hidden border border-sky-500/30">
                <div 
                  className="bg-sky-400 h-full transition-all duration-1000" 
                  style={{ width: `${targetCount === 'auto' ? 65 : (targetCount > 0 ? (progress / targetCount) * 100 : 35)}%` }} 
                />
              </div>
            </div>
          )}

          {!isLoading && (
            <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
              {appStage === 'srsInput' && (
                <SrsInputForm onSubmit={handleRequirementSubmit} initialSrs={reqSource?.type === 'text' ? reqSource.content : ''} />
              )}

              {appStage === 'mappingScenarios' && reqSource && (
                <ScenarioMapper 
                  scenarios={scenarios} 
                  reqSource={reqSource}
                  onProceed={handleProceedToGeneration} 
                  onBack={handleReset} 
                />
              )}

              {appStage === 'selectCount' && (
                <TestCaseGenerationOptions onGenerate={handleGenerateTestCases} onBack={() => setAppStage('mappingScenarios')} />
              )}
              
              {appStage === 'displayResults' && testCases.length > 0 && (
                <TestCaseViewer
                  testCases={testCases}
                  proposedCases={proposedCases}
                  onDownload={handleDownload}
                  onAnalyze={handleAnalyzeSuite}
                  onReset={handleReset}
                  onBack={() => setAppStage('selectCount')}
                  onAddProposed={handleAddProposed}
                  onRefineCase={handleRefineCase}
                />
              )}

              {appStage === 'analysisView' && analysisData && testCases.length > 0 && (
                <AnalysisDashboard 
                  data={analysisData} 
                  testCases={testCases} 
                  onBack={() => setAppStage('displayResults')}
                  onDownloadReport={() => handleDownload('analysis-pdf')}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20 flex flex-col items-center gap-6 opacity-60">
        <div className="flex flex-wrap items-center justify-center gap-16">
          <div className="flex items-center gap-3">
             <Brain className="w-10 h-10 text-sky-400" />
             <div className="flex flex-col">
               <span className="text-[10px] font-orbitron font-black text-white uppercase tracking-[0.2em]">Neural Engine</span>
               <span className="text-[8px] font-mono text-sky-500/70 uppercase tracking-widest">Grounded Node Logic Active</span>
             </div>
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-2">
          <div className="h-px w-12 bg-slate-800"></div>
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-[0.4em] font-black">
            Design by <span className="text-sky-500/80">S.M. Ibrahim</span>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
