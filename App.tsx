
import React, { useState } from 'react';
import { AnalysisState, Recommendation, UserPersona, PortfolioItem } from './types';
import { runPipeline } from './services/pipeline';
import { MarketChart } from './components/MarketChart';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    isPro: false,
    stage: 'idle',
    persona: 'analyst',
    portfolio: [
      { symbol: 'MSFT', shares: 10, avgPrice: 380.50 },
      { symbol: 'AAPL', shares: 5, avgPrice: 175.20 }
    ]
  });

  const handleAnalysis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || state.isAnalyzing) return;

    // Optimistic Reset
    setState(prev => ({
      ...prev,
      isAnalyzing: true,
      error: undefined,
      stage: 'parsing',
      decision: undefined,
      docIntel: undefined,
      forecasts: undefined
    }));

    await runPipeline(input, state.isPro, state.persona, state.portfolio, (update) => {
      setState(prev => ({ ...prev, ...update }));
    });
  };

  const getStatusColor = (stage: string) => {
    const stages = ['parsing', 'documents', 'market', 'sentiment', 'deciding'];
    const idx = stages.indexOf(stage);
    const currentIdx = stages.indexOf(state.stage);
    if (state.stage === 'complete') return "text-emerald-400";
    if (idx < currentIdx) return "text-emerald-400";
    if (idx === currentIdx) return "text-blue-400 font-bold animate-pulse";
    return "text-slate-500";
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${state.isPro ? 'bg-slate-950 text-amber-50' : 'bg-slate-950 text-slate-50'}`}>
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Compressed Header for Speed */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl ${state.isPro ? 'bg-amber-500 text-slate-900' : 'bg-blue-600 text-white'}`}>I</div>
            <h1 className="text-xl font-black italic">InvestGuide</h1>
          </div>

          <div className="flex gap-3 items-center">
            <div className="flex bg-slate-900 rounded-lg p-1 border border-white/5">
              <button onClick={() => setState(p => ({ ...p, persona: 'simple' }))} className={`px-3 py-1 text-[10px] font-bold rounded ${state.persona === 'simple' ? 'bg-slate-700' : 'text-slate-500'}`}>FAST</button>
              <button onClick={() => setState(p => ({ ...p, persona: 'analyst' }))} className={`px-3 py-1 text-[10px] font-bold rounded ${state.persona === 'analyst' ? 'bg-slate-700' : 'text-slate-500'}`}>DEEP</button>
            </div>
            <button onClick={() => setState(p => ({ ...p, isPro: !p.isPro }))} className={`px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${state.isPro ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
              {state.isPro ? 'PRO' : 'FREE'}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 space-y-4">
            <section className="glass-panel rounded-2xl p-4 border-white/5">
              <h3 className="text-[10px] font-black uppercase text-slate-500 mb-3">Portfolio</h3>
              <div className="space-y-2">
                {state.portfolio.map((item, i) => (
                  <div key={i} className="flex justify-between text-[11px] p-2 bg-white/5 rounded-lg border border-white/5">
                    <span className="font-bold">{item.symbol}</span>
                    <span className="text-slate-400">${item.avgPrice}</span>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <main className="lg:col-span-9 space-y-6">
            <section className="glass-panel rounded-3xl p-8 border-white/5 shadow-xl">
              <form onSubmit={handleAnalysis} className="space-y-4">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Enter symbol or query for instant analysis..."
                  className="w-full h-24 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-lg focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all resize-none"
                />
                <button
                  disabled={state.isAnalyzing || !input.trim()}
                  type="submit"
                  className={`w-full py-4 font-black rounded-xl transition-all flex items-center justify-center gap-2 ${state.isPro ? 'bg-amber-500 text-slate-950' : 'bg-white text-slate-950'}`}
                >
                  {state.isAnalyzing ? 'CLUSTER PROCESSING...' : 'EXECUTE'}
                </button>
              </form>
            </section>

            {/* Ultra-Fast Progress Bar */}
            {state.isAnalyzing && (
              <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]" style={{ width: '30%' }}></div>
              </div>
            )}

            {state.error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm animate-in fade-in duration-300">
                <span className="font-bold">Error:</span> {state.error}
              </div>
            )}

            {state.decision && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className={`glass-panel rounded-3xl p-8 relative border ${state.isPro ? 'border-amber-500/20' : 'border-white/10'}`}>
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">System Signal</span>
                      <h3 className="text-6xl font-black italic">{state.decision.recommendation}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Confidence</p>
                      <p className="text-2xl font-black text-emerald-400">{state.decision.confidence}%</p>
                    </div>
                  </div>

                  <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                    <p className="text-sm leading-relaxed text-slate-300">
                      {state.decision.rationale}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel rounded-3xl p-6 border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-4">Market Prediction</h4>
                    {state.marketData && state.forecasts && <MarketChart data={state.marketData} forecasts={state.forecasts} />}
                  </div>
                  <div className="glass-panel rounded-3xl p-6 border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-4">Risk Exposure</h4>
                    <div className="space-y-3">
                      {state.scenarios?.map((s, i) => (
                        <div key={i} className="p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="font-bold">{s.scenario}</span>
                            <span className={s.impactScore > 0 ? 'text-emerald-400' : 'text-red-400'}>
                              {(s.impactScore * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                            <div className={`h-full ${s.impactScore > 0 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.abs(s.impactScore) * 100}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
      `}</style>
    </div>
  );
};

export default App;
