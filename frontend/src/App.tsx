import { useState } from 'react';
import axios from 'axios';
import { Activity, ShieldAlert, Zap, Terminal, Search, AlertTriangle } from 'lucide-react';
import SimulationChart from './components/SimulationChart';
import NetworkGraph from './components/NetworkGraph';
import type { AnalysisResponse, Comment } from './types';

function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AnalysisResponse | null>(null);

  const analyzeRumor = async () => {
    if (!input) return;
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/analyze', { text: input });
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert("System Error: Check Backend Connection");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cyber-black text-slate-300 p-6 font-mono selection:bg-cyber-primary selection:text-black">
      
      <header className="mb-8 flex items-center justify-between border-b border-cyber-primary/30 pb-4">
        <div className="flex items-center gap-3">
          <Activity className="text-cyber-primary animate-pulse" />
          <h1 className="text-2xl font-bold tracking-wider text-white">
            DIGITAL TWIN <span className="text-cyber-primary">NEXUS</span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-cyber-success">
          <div className="w-2 h-2 rounded-full bg-cyber-success animate-pulse"></div>
          SYSTEM ONLINE
        </div>
      </header>

      <section className="max-w-4xl mx-auto mb-12">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyber-primary to-cyber-accent rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-500"></div>
          <div className="relative flex bg-cyber-dark rounded-lg p-2">
            <input 
              type="text" 
              placeholder="Enter rumor intelligence..." 
              className="w-full bg-transparent border-none outline-none text-white px-4 py-2 placeholder-slate-500"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && analyzeRumor()}
            />
            <button 
              onClick={analyzeRumor}
              disabled={loading}
              className="bg-cyber-primary/20 text-cyber-primary px-6 py-2 rounded border border-cyber-primary/50 hover:bg-cyber-primary hover:text-black transition-all flex items-center gap-2"
            >
              {loading ? <Zap className="animate-spin" size={18} /> : <Search size={18} />}
              {loading ? "PROCESSING..." : "ANALYZE"}
            </button>
          </div>
        </div>
      </section>

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-10 duration-700">
          
          <div className="md:col-span-4 space-y-6">
            <div className="bg-cyber-dark border border-cyber-danger/30 p-6 rounded-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-20"><ShieldAlert size={100} /></div>
              <h3 className="text-cyber-danger font-bold text-lg mb-2 flex items-center gap-2">
                <AlertTriangle size={20}/> THREAT INDEX
              </h3>
              <div className="text-6xl font-black text-white mb-2">{data.threat_score}/10</div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-600 transition-all duration-1000" 
                  style={{ width: `${data.threat_score * 10}%` }}
                ></div>
              </div>
              <p className="mt-4 text-sm text-slate-400">
                VERDICT: <span className="text-white font-bold">{data.analysis.verification.status.toUpperCase()}</span>
              </p>
            </div>

            <div className="bg-cyber-dark border border-slate-800 p-4 rounded-lg h-[400px] overflow-y-auto">
              <h3 className="text-cyber-primary font-bold mb-4 flex items-center gap-2">
                <Terminal size={18}/> LIVE INTERCEPT
              </h3>
              <div className="space-y-3">
                
                {data.social_feed.map((comment: Comment) => (
                  <div key={comment.id} className="p-3 bg-slate-900/50 rounded border-l-2 border-slate-700 hover:border-cyber-primary transition-colors text-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-cyber-primary/80 font-bold text-xs">@{comment.user}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded ${
                        comment.stance.includes("Fear") ? "bg-red-900/50 text-red-400" :
                        comment.stance.includes("Supportive") ? "bg-green-900/50 text-green-400" :
                        "bg-slate-700 text-slate-300"
                      }`}>
                        {comment.stance.split("/")[0]}
                      </span>
                    </div>
                    <p className="text-slate-300">{comment.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-6">
            <div className="bg-cyber-dark border border-slate-800 p-4 rounded-lg h-[350px]">
              <h3 className="text-cyber-primary font-bold mb-2">PREDICTIVE VIRAL CURVE (50 HRS)</h3>
              <div className="h-[300px]">
                <SimulationChart data={data.simulation} />
              </div>
            </div>

            <div className="bg-cyber-dark border border-slate-800 p-4 rounded-lg">
              <h3 className="text-cyber-primary font-bold mb-2">NETWORK PROPAGATION MAP</h3>
              <NetworkGraph comments={data.social_feed} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;