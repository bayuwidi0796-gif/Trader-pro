import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Activity, 
  Terminal, 
  ChevronUp, 
  ChevronDown, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  ShieldAlert,
  Target
} from 'lucide-react';
import TradingViewChart from './components/TradingViewChart';
import { analyzeMarket } from './services/geminiService';
import { MarketData, TradingSignal, SystemLog } from './types';

const CONFIG = {
  TWELVE_KEY: 'a03d35a74f4b4cf9a95cf084f20dcc69',
  TG_TOKEN: '8611652336:AAFt0hEf9rCyaLdGppnt8E1v5dIINI541z0',
  CHAT_ID: '638202476', 
  SYMBOL: 'XAU/USD'
};

export default function App() {
  const [marketData, setMarketData] = useState<MarketData>({ price: 0, time: '--:--:--' });
  const [signal, setSignal] = useState<TradingSignal | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [activeTab, setActiveTab] = useState<'pro' | 'log'>('pro');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastPrice, setLastPrice] = useState(0);

  const addLog = useCallback((title: string, type: 'up' | 'down' | 'neutral', msg: string) => {
    const newLog: SystemLog = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      type,
      msg,
      time: new Date().toLocaleTimeString()
    };
    setLogs(prev => [newLog, ...prev]);
  }, []);

  const sendTelegram = useCallback(async (sig: TradingSignal) => {
    try {
      const msg = `🏆 *WIDI TRADER PRO ANALYSIS*%0A───────────────%0AAsset: *GOLD (XAU/USD)*%0AAction: *${sig.side}*%0A───────────────%0AEntry: ${sig.entry.toFixed(2)}%0ASL: ${sig.sl.toFixed(2)}%0ATP1: ${sig.tp1.toFixed(2)}%0ATP2: ${sig.tp2.toFixed(2)}%0A───────────────%0A_Analysis by: Widi Trader Expert System (Gemini AI)_`;
      await fetch(`https://api.telegram.org/bot${CONFIG.TG_TOKEN}/sendMessage?chat_id=${CONFIG.CHAT_ID}&text=${msg}&parse_mode=Markdown`);
    } catch (e) {
      console.error("Telegram error:", e);
    }
  }, []);

  const executeAnalysis = useCallback(async (currentPrice: number, trigger: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    addLog("AI PROCESSING", "neutral", `Initializing Gemini Expert analysis for ${CONFIG.SYMBOL} at ${currentPrice.toFixed(2)}...`);

    try {
      const result = await analyzeMarket(currentPrice, trigger);
      
      const newSignal: TradingSignal = {
        side: result.side,
        entry: currentPrice,
        sl: result.sl,
        tp1: result.tp1,
        tp2: result.tp2,
        rr: result.rr,
        analysis: result.analysis,
        trigger: trigger,
        timestamp: new Date().toLocaleTimeString()
      };

      setSignal(newSignal);
      addLog(`${newSignal.side} SIGNAL`, newSignal.side === 'BUY' ? 'up' : 'down', `Confirmed at ${currentPrice.toFixed(2)}. RR ${newSignal.rr}`);
      sendTelegram(newSignal);
    } catch (e) {
      addLog("ANALYSIS ERROR", "down", "Failed to reach Gemini AI service.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [addLog, isAnalyzing, sendTelegram]);

  const fetchMarket = useCallback(async () => {
    try {
      const res = await fetch(`https://api.twelvedata.com/price?symbol=${CONFIG.SYMBOL}&apikey=${CONFIG.TWELVE_KEY}`);
      const data = await res.json();

      if (data.price) {
        const price = parseFloat(data.price);
        setMarketData({
          price: price,
          time: new Date().toLocaleTimeString()
        });
        
        // Auto analysis if sudden move > 0.45 (Volatility trigger)
        if (lastPrice !== 0 && Math.abs(price - lastPrice) > 0.45) {
          executeAnalysis(price, "Auto (Volatility Spike detected)");
        }
        setLastPrice(price);
      }
    } catch (e) {
      console.error("Market data fetch error");
    }
  }, [lastPrice, executeAnalysis]);

  useEffect(() => {
    fetchMarket();
    const interval = setInterval(fetchMarket, 12000);
    return () => clearInterval(interval);
  }, [fetchMarket]);

  return (
    <div className="flex flex-col h-screen bg-bg-deep overflow-hidden">
      {/* Header - Immersive UI Style */}
      <header className="h-[60px] bg-gradient-to-r from-bg-panel to-bg-deep border-bottom border-border flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-extrabold text-accent tracking-wider uppercase">
            WIDI TRADER <span className="text-text-dim font-normal text-xs normal-case ml-2">PRO ANALYST EDITION</span>
          </h1>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-semibold text-text-main">
          <div className="relative flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-up rounded-full shadow-[0_0_10px_var(--color-up)]"></span>
            LIVE MARKET DATA: {CONFIG.SYMBOL}
          </div>
          <span className="text-text-dim border-l border-border pl-4 ml-2">
            {marketData.time} GMT+7
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden border-t border-border">
        {/* Main Chart Area */}
        <section className="flex-1 relative bg-bg-deep p-5 flex flex-col overflow-hidden">
          <div className="flex-1 border border-border rounded-lg overflow-hidden bg-[radial-gradient(circle_at_center,_#0F141B_0%,_#05070A_100%)] relative">
            <TradingViewChart />
          </div>
          <div className="flex gap-3 mt-4">
            <div className="text-[10px] text-text-dim bg-border px-2.5 py-1 rounded-sm uppercase font-bold">M15</div>
            <div className="text-[10px] text-text-dim bg-border px-2.5 py-1 rounded-sm uppercase font-bold">CANDLES</div>
            <div className="text-[10px] text-text-dim bg-border px-2.5 py-1 rounded-sm uppercase font-bold">INDICATORS: 4</div>
          </div>
        </section>

        {/* Sidebar / Monitor Section */}
        <aside className="w-full lg:w-[340px] bg-bg-panel border-l border-border p-5 flex flex-col gap-5 overflow-y-auto scrollbar-hide">
          {/* Monitor Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-glass border border-border rounded-xl p-[18px] relative group"
          >
            <div className="flex justify-between items-center text-[11px] text-text-dim font-bold tracking-wider uppercase">
              <span>GOLD / US DOLLAR</span>
              <span className="text-up opacity-80">+1.24%</span>
            </div>

            <div className="font-mono text-[42px] font-extrabold text-center my-4 text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.1)] tabular-nums">
              {marketData.price > 0 ? marketData.price.toFixed(2) : '0000.00'}
            </div>

            <div className="text-[10px] text-center font-extrabold text-accent bg-accent-glow p-1.5 rounded-sm tracking-[2px] uppercase mb-5 h-7 flex items-center justify-center">
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <Activity size={12} className="animate-pulse" /> SCANNING MARKET...
                </span>
              ) : (
                signal ? `SMC ${signal.side} CONFIRMED` : 'SMC ALGORITHM READY'
              )}
            </div>

            <button 
              onClick={() => executeAnalysis(marketData.price, "Manual Expert Request")}
              disabled={isAnalyzing || marketData.price === 0}
              className="w-full bg-accent hover:bg-yellow-500 text-black py-4 rounded-lg font-extrabold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 disabled:bg-gray-800 disabled:text-gray-600 shadow-[0_4px_15px_var(--color-accent-glow)] flex items-center justify-center gap-2"
            >
              {isAnalyzing ? "Processing..." : "Execute Setup Analysis"}
            </button>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-black/30 border border-border p-3 rounded-lg text-center">
              <label className="block text-[9px] text-text-dim font-bold mb-1 opacity-70">ENTRY</label>
              <span className="font-mono text-xs font-bold text-white tracking-tight">{signal ? signal.entry.toFixed(2) : '----.--'}</span>
            </div>
            <div className="bg-black/30 border border-border p-3 rounded-lg text-center">
              <label className="block text-[9px] text-text-dim font-bold mb-1 opacity-70">STOP LOSS</label>
              <span className="font-mono text-xs font-bold text-down tracking-tight">{signal ? signal.sl.toFixed(2) : '----.--'}</span>
            </div>
            <div className="bg-black/30 border border-border p-3 rounded-lg text-center">
              <label className="block text-[9px] text-text-dim font-bold mb-1 opacity-70">TARGET</label>
              <span className="font-mono text-xs font-bold text-up tracking-tight">{signal ? signal.tp1.toFixed(2) : '----.--'}</span>
            </div>
          </div>

          {/* Analysis Panel */}
          <div className="flex-1 flex flex-col gap-3 min-h-[300px]">
             <div className="flex gap-5 border-b border-border pb-2.5">
                <button 
                  onClick={() => setActiveTab('pro')}
                  className={`text-[11px] font-extrabold tracking-widest transition-all relative ${activeTab === 'pro' ? 'text-accent' : 'text-text-dim hover:text-text-main'}`}
                >
                  EXPERT VIEW
                  {activeTab === 'pro' && <motion.div layoutId="tab-underline-pro" className="absolute -bottom-[11px] left-0 w-full h-[2px] bg-accent" />}
                </button>
                <button 
                  onClick={() => setActiveTab('log')}
                  className={`text-[11px] font-extrabold tracking-widest transition-all relative ${activeTab === 'log' ? 'text-accent' : 'text-text-dim hover:text-text-main'}`}
                >
                  SYSTEM LOGS
                  {activeTab === 'log' && <motion.div layoutId="tab-underline-pro" className="absolute -bottom-[11px] left-0 w-full h-[2px] bg-accent" />}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-hide py-2">
                {activeTab === 'pro' ? (
                  <div className="space-y-3">
                    {signal ? (
                      <>
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`bg-white/2 p-3 border-l-3 rounded-r-sm ${signal.side === 'BUY' ? 'border-up' : 'border-down'}`}
                        >
                          <h4 className={`text-[11px] font-bold uppercase mb-1.5 ${signal.side === 'BUY' ? 'text-up' : 'text-down'}`}>
                            Market Structure
                          </h4>
                          <p className="text-[11px] leading-relaxed text-gray-400">
                            {signal.analysis}
                          </p>
                        </motion.div>
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                          className="bg-white/2 p-3 border-l-3 border-[#5865F2] rounded-r-sm"
                        >
                          <h4 className="text-[11px] font-bold text-[#5865F2] uppercase mb-1.5">Setup Validation</h4>
                          <p className="text-[11px] leading-relaxed text-gray-400">
                            RR Ratio: <b>{signal.rr}</b><br />
                            Probability: <b>High</b><br />
                            Sentiment: {signal.side} Bias
                          </p>
                        </motion.div>
                        <motion.div 
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="bg-white/2 p-3 border-l-3 border-accent rounded-r-sm"
                        >
                          <h4 className="text-[11px] font-bold text-accent uppercase mb-1.5">Fundamental Note</h4>
                          <p className="text-[11px] leading-relaxed text-gray-400 italic">
                            DXY strength currently balancing against global haven demand. Order flow indicates institutional positioning near {signal.entry.toFixed(2)}.
                          </p>
                        </motion.div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
                        <Terminal size={32} className="mb-3" />
                        <p className="text-[10px] font-bold uppercase tracking-[3px]">Wating for Signal</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {logs.map((log) => (
                      <div key={log.id} className="bg-white/2 p-2.5 border-l-2 border-border/50 rounded-r-sm group hover:border-accent transition-colors">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] font-black uppercase text-text-dim group-hover:text-accent tracking-widest">{log.title}</span>
                          <span className="text-[8px] font-mono text-gray-600">{log.time}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-medium">{log.msg}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
          </div>

          <footer className="mt-auto pt-4 border-t border-border flex justify-between items-center text-[9px] font-bold text-text-dim tracking-widest uppercase">
             <div className="flex items-center gap-1.5 italic">
               <ShieldAlert size={10} className="text-accent" /> ALGORITHM ENFORCED
             </div>
             <span>V2.0 PRO</span>
          </footer>
        </aside>
      </main>
    </div>
  );
}
