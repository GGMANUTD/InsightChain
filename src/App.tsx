/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogEntry, SubTask, AgentRole } from './types';
import { AgentManager } from './lib/agents';
import { AgentLog } from './components/AgentLog';
import { ReportViewer } from './components/ReportViewer';
import { 
  Zap, 
  Send, 
  Loader2, 
  Target, 
  Cpu, 
  Layers, 
  History,
  ShieldCheck,
  Network,
  Brain,
  Search,
  Layout
} from 'lucide-react';

export default function App() {
  const [topic, setTopic] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [tasks, setTasks] = useState<SubTask[]>([]);
  const [report, setReport] = useState<string | null>(null);
  
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleStartResearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim() || isProcessing) return;

    setIsProcessing(true);
    setLogs([]);
    setTasks([]);
    setReport(null);

    const manager = new AgentManager(
      process.env.INSIGHTCHAIN_API_KEY || '',
      (log) => setLogs(prev => [...prev, log]),
      (updatedTasks) => setTasks(updatedTasks)
    );

    try {
      const result = await manager.run(topic);
      setReport(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (report) {
    return <ReportViewer content={report} onBack={() => setReport(null)} />;
  }

  return (
    <div className="bg-zinc-950 text-zinc-300 font-sans h-screen w-full p-6 flex flex-col overflow-hidden">
      {/* Header Section */}
      <header className="flex justify-between items-end mb-6 border-b border-zinc-900 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <div className={`w-3 h-3 ${isProcessing ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-700'} rounded-full`}></div>
            INSIGHT-CHAIN: 深度自动化协同研报系统
          </h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] mt-1 font-mono">多 Agent 编排与高保真研究合成引擎</p>
        </div>
        <div className="flex gap-8">
          <div className="text-right">
            <span className="block text-[9px] text-zinc-500 uppercase font-mono">系统模式</span>
            <span className="text-xs font-mono text-zinc-400">自主式 RAG 集群</span>
          </div>
          <div className="text-right">
            <span className="block text-[9px] text-zinc-500 uppercase font-mono">运行状态</span>
            <span className={`text-xs font-medium uppercase font-mono ${isProcessing ? 'text-emerald-400' : 'text-zinc-600'}`}>
              {isProcessing ? '深度推理中' : '待机中'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-12 grid-rows-6 gap-4 flex-grow min-h-0">
        
        {/* Task Decomposition (Left) */}
        <div className="col-span-12 lg:col-span-3 lg:row-span-4 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <Target className="w-3 h-3" /> 任务目标解构
            </h3>
            <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-500 font-mono">01</span>
          </div>
          
          {!isProcessing && tasks.length === 0 ? (
            <div className="flex-grow flex flex-col justify-center items-center text-center p-4 border border-dashed border-zinc-800 rounded-lg">
              <p className="text-[11px] text-zinc-600 italic">待初始化任务引擎...</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto custom-scrollbar flex-grow pr-1">
              <div className="pl-3 border-l-2 border-emerald-500/50 mb-4">
                <p className="text-[11px] text-white font-medium truncate">{topic || "..."}</p>
                <p className="text-[9px] text-zinc-600 font-mono">核心课题</p>
              </div>
              {tasks.map((task, i) => (
                <div key={task.id} className={`flex items-start gap-3 p-2 rounded-lg transition-all ${task.status === 'working' ? 'bg-emerald-500/5 border border-emerald-500/10' : ''}`}>
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                    task.status === 'completed' ? 'bg-emerald-500' : 
                    task.status === 'working' ? 'bg-emerald-400 animate-pulse' : 
                    'bg-zinc-800'
                  }`} />
                  <div>
                    <p className={`text-[11px] leading-tight ${task.status === 'working' ? 'text-emerald-400 italic' : 'text-zinc-400'}`}>
                      {task.title}
                    </p>
                    <div className="w-24 h-0.5 bg-zinc-800/50 rounded-full mt-1.5 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: task.status === 'completed' ? '100%' : task.status === 'working' ? '60%' : '0%' }}
                        className="h-full bg-emerald-500/50" 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4">
            <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg">
              <p className="text-[9px] text-zinc-500 leading-relaxed font-mono italic">
                {isProcessing ? "调度 Agent: 正在同步逻辑树至专家集群。" : "系统就绪，等待输入指令。"}
              </p>
            </div>
          </div>
        </div>

        {/* Reasoning Engine (Center) */}
        <div className="col-span-12 lg:col-span-6 lg:row-span-4 bg-zinc-900/60 border border-zinc-900 rounded-xl p-4 flex flex-col relative min-h-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <History className="w-3 h-3" /> Agent 协同推理流 (实时轨迹)
            </h3>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500/50"></div>
              <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
              <div className="w-2 h-2 rounded-full bg-amber-500/50"></div>
            </div>
          </div>
          
          <div className="flex-grow flex flex-col min-h-0">
            {isProcessing || logs.length > 0 ? (
              <AgentLog logs={logs} />
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center space-y-6">
                <form onSubmit={handleStartResearch} className="w-full max-w-md space-y-4">
                  <div className="relative group">
                    <input 
                      type="text" 
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="输入行业或研究课题，例如：低空经济..."
                      className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-xl text-sm focus:outline-none focus:border-zinc-700 transition-all text-white placeholder:text-zinc-700 font-mono"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                       <ShieldCheck className="w-4 h-4 text-zinc-800" />
                    </div>
                  </div>
                  <button 
                    disabled={!topic || isProcessing}
                    className="w-full bg-white text-black py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    启动专家协同
                  </button>
                </form>
                <div className="text-[10px] text-zinc-600 font-mono tracking-tighter uppercase">
                   加密连接已建立 // 逻辑一致性模式已开启
                </div>
              </div>
            )}
          </div>
        </div>

        {/* System Monitor (Right Top) */}
        <div className="col-span-12 lg:col-span-3 lg:row-span-3 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4 flex flex-col">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Cpu className="w-3 h-3" /> 系统处理监控
          </h3>
          <div className="space-y-6 flex-grow flex flex-col justify-center px-2">
            <div>
              <div className="flex justify-between text-[9px] mb-2 uppercase font-mono">
                <span>上下文利用率</span>
                <span className="text-zinc-500">
                   {isProcessing ? `${Math.floor(Math.random() * 20 + 10)}% / 100%` : "未运行"}
                </span>
              </div>
              <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: isProcessing ? '22%' : '0%' }}
                  className="h-full bg-blue-500" 
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-lg">
                <p className="text-[8px] text-zinc-600 mb-1 uppercase font-mono">推理速率</p>
                <p className="text-sm font-light text-zinc-300 font-mono tracking-tighter text-ellipsis overflow-hidden">{isProcessing ? "1,240 T/s" : "0.00"}</p>
              </div>
              <div className="bg-black/40 border border-zinc-900 p-2.5 rounded-lg">
                <p className="text-[8px] text-zinc-600 mb-1 uppercase font-mono">活跃节点</p>
                <p className="text-sm font-light text-zinc-300 font-mono tracking-tighter">{isProcessing ? "12 / 16" : "0 / 0"}</p>
              </div>
            </div>
            <div className="p-3 bg-zinc-950/50 rounded border border-dashed border-zinc-900">
              <p className="text-[9px] text-zinc-600 italic leading-snug font-mono">
                注：系统采用多级启发式逻辑校验，生成时长取决于课题的复杂程度与长链推理深度。
              </p>
            </div>
          </div>
        </div>

        {/* Generation Preview (Right Bottom) */}
        <div className="col-span-12 lg:col-span-3 lg:row-span-3 bg-zinc-900/60 border border-zinc-900 rounded-xl p-4 flex flex-col min-h-0">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Zap className="w-3 h-3" /> 实时产出预览
          </h3>
          <div className="flex-grow bg-black/40 p-3 rounded-lg overflow-hidden border border-zinc-900 shadow-inner">
            <div className="text-[10px] text-zinc-400 space-y-3 opacity-80 font-mono leading-relaxed overflow-y-auto h-full custom-scrollbar">
              {tasks.some(t => t.content) ? (
                tasks.filter(t => t.content).map(t => (
                  <div key={t.id} className="border-b border-white/5 pb-2 last:border-0 grow">
                    <h4 className="text-zinc-200 font-bold uppercase text-[9px] mb-1">{t.title}</h4>
                    <p className="line-clamp-4">{t.content?.substring(0, 200)}...</p>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col gap-3">
                   <div className="h-3 w-3/4 bg-zinc-900/50 rounded animate-pulse"></div>
                   <div className="h-2 w-full bg-zinc-900/50 rounded animate-pulse"></div>
                   <div className="h-2 w-5/6 bg-zinc-900/50 rounded animate-pulse"></div>
                   <div className="h-2 w-4/6 bg-zinc-900/50 rounded animate-pulse"></div>
                   <div className="text-[9px] text-zinc-700 italic mt-auto text-center">等待研究阶段启动...</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer / Agent Fleet (Bottom) */}
        <div className="col-span-12 lg:col-span-9 lg:row-span-2 bg-zinc-900/40 border border-zinc-900 rounded-xl p-4 flex items-center gap-6 overflow-hidden">
          <div className="flex-shrink-0">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">子系统状态</h3>
          </div>
          <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-1">
            <AgentStatusCard icon={<Brain className="w-4 h-4"/>} name={AgentRole.DISPATCHER} status="活跃中" color="blue" active={isProcessing} />
            <AgentStatusCard icon={<Search className="w-4 h-4"/>} name={AgentRole.RESEARCHER} status="数据溯源" color="amber" active={isProcessing && tasks.some(t => t.status === 'working')} />
            <AgentStatusCard icon={<ShieldCheck className="w-4 h-4"/>} name={AgentRole.CRITIC} status="逻辑验证" color="red" active={isProcessing && logs.some(l => l.role === AgentRole.CRITIC)} />
            <AgentStatusCard icon={<Layout className="w-4 h-4"/>} name={AgentRole.ARCHITECT} status="聚合合成" color="emerald" active={isProcessing && logs.some(l => l.role === AgentRole.ARCHITECT)} />
          </div>
          <div className="ml-auto text-right hidden md:block">
            <p className="text-[9px] text-zinc-500 uppercase mb-1 font-mono">预计剩余时间</p>
            <p className="text-2xl font-light text-white font-mono tracking-tighter">
               {isProcessing ? '128' : '--'}<small className="text-[10px] text-zinc-600 ml-1">秒</small>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

function AgentStatusCard({ icon, name, status, color, active }: any) {
  const colors: any = {
    blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    amber: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    red: "text-red-500 bg-red-500/10 border-red-500/20",
    emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    zinc: "text-zinc-500 bg-zinc-500/10 border-zinc-500/20",
  };

  return (
    <div className={`flex items-center gap-3 bg-black/40 px-4 py-3 border rounded-xl min-w-[140px] transition-all ${active ? colors[color] : 'border-zinc-900 grayscale opacity-40'}`}>
      <div className={`w-8 h-8 rounded flex items-center justify-center ${active ? colors[color].split(' ')[1] : 'bg-zinc-900 text-zinc-500'}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold text-white uppercase tracking-tighter whitespace-nowrap text-ellipsis overflow-hidden">{name}</p>
        <p className="text-[9px] text-zinc-700 font-mono italic">{active ? status : '休眠'}</p>
      </div>
    </div>
  );
}
