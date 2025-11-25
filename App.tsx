import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, SalaryConfig } from './types';
import { DEFAULT_SALARY_CONFIG } from './constants';
import WageTicker from './components/WageTicker';
import TaskCard from './components/TaskCard';
import SettingsDialog from './components/SettingsDialog';
import { Plus, Settings, Briefcase, Coffee, CheckCircle } from 'lucide-react';
import { getDailyQuote, initializeAI } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [config, setConfig] = useState<SalaryConfig>(() => {
    const saved = localStorage.getItem('salaryConfig');
    return saved ? JSON.parse(saved) : DEFAULT_SALARY_CONFIG;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [dailyQuote, setDailyQuote] = useState<string>("正在加载今日鸡汤...");
  const [activeTab, setActiveTab] = useState<'ALL' | 'TODO' | 'DOING' | 'DONE'>('ALL');

  // --- Effects ---
  useEffect(() => {
    // Check for API Key
    const key = localStorage.getItem('gemini_api_key');
    if (key) {
      initializeAI(key);
      getDailyQuote().then(setDailyQuote);
    } else {
      setDailyQuote("请点击右上角设置图标，配置 API Key 开启 AI 功能。");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('salaryConfig', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // --- Handlers ---
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle.trim(),
      status: TaskStatus.TODO,
      createdAt: Date.now(),
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle('');
  };

  const handleUpdateStatus = (id: string, status: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // --- Filtering ---
  const filteredTasks = tasks.filter(task => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'TODO') return task.status === TaskStatus.TODO;
    if (activeTab === 'DOING') return task.status === TaskStatus.IN_PROGRESS;
    if (activeTab === 'DONE') return task.status === TaskStatus.DONE;
    return true;
  });

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === TaskStatus.DONE).length,
    doing: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length
  };

  return (
    <div className="min-h-screen bg-brand-cream pb-12 font-sans selection:bg-brand-yellow selection:text-brand-yellowDark">
      
      {/* Header / Nav */}
      <header className="px-6 py-6 flex justify-between items-center max-w-2xl mx-auto">
        <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-brand-yellow">
                <Briefcase className="w-6 h-6" />
            </div>
            <div>
                <h1 className="font-black text-xl text-slate-900 tracking-tight">MoneyClock</h1>
                <p className="text-xs text-slate-500 font-bold">工资闹钟</p>
            </div>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-3 bg-white rounded-2xl shadow-sm text-slate-400 hover:text-slate-800 hover:shadow-md transition-all active:scale-95 border border-slate-100"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-2xl mx-auto px-4 space-y-8">
        
        {/* Hero: Wage Ticker */}
        <section>
          <WageTicker config={config} />
        </section>

        {/* Daily Quote (Gemini) */}
        <section className="bg-white/50 backdrop-blur-sm border border-slate-100 rounded-2xl p-4 text-center">
            <p className="text-slate-600 text-sm font-medium italic">
                "{dailyQuote}"
            </p>
        </section>

        {/* Task Dashboard */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                <span>今日任务</span>
                <span className="text-xs font-bold bg-slate-200 text-slate-600 px-2 py-1 rounded-lg">{stats.done}/{stats.total}</span>
             </h2>
             
             {/* Simple Tabs */}
             <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm border border-slate-100">
                {(['ALL', 'TODO', 'DOING', 'DONE'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`
                            px-3 py-1.5 rounded-lg text-xs font-bold transition-all
                            ${activeTab === tab ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-50'}
                        `}
                    >
                        {tab === 'ALL' ? '全部' : tab === 'TODO' ? '待办' : tab === 'DOING' ? '进行' : '完成'}
                    </button>
                ))}
             </div>
          </div>

          {/* Add Task Form */}
          <form onSubmit={handleAddTask} className="relative group">
            <input 
              type="text" 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="添加一个新的赚钱任务..." 
              className="w-full bg-white border-2 border-slate-100 text-slate-800 placeholder:text-slate-300 rounded-2xl pl-5 pr-14 py-4 focus:ring-4 focus:ring-brand-yellow/20 focus:border-brand-yellow outline-none transition-all shadow-sm hover:shadow-md"
            />
            <button 
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-slate-900 rounded-xl flex items-center justify-center text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 active:scale-95 transition-all"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>

          {/* Task List */}
          <div className="space-y-0">
            {filteredTasks.length === 0 ? (
                <div className="text-center py-12 opacity-50">
                    <Coffee className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-400 font-bold">当前状态下没有任务</p>
                    <p className="text-slate-300 text-sm">摸鱼时间到了？</p>
                </div>
            ) : (
                filteredTasks.map(task => (
                    <TaskCard 
                        key={task.id} 
                        task={task} 
                        onUpdateStatus={handleUpdateStatus}
                        onDelete={handleDeleteTask}
                    />
                ))
            )}
          </div>
        </section>

      </main>

      <SettingsDialog 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        config={config} 
        onSave={setConfig} 
      />
    </div>
  );
};

export default App;