import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { STATUS_COLORS, STATUS_LABELS } from '../constants';
import { CheckCircle2, Circle, Clock, Sparkles, Trash2, ChevronRight } from 'lucide-react';
import { getTaskAdvice } from '../services/geminiService';

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdateStatus, onDelete }) => {
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const [tip, setTip] = useState<string | null>(task.aiTip || null);

  const handleNextStatus = () => {
    if (task.status === TaskStatus.TODO) onUpdateStatus(task.id, TaskStatus.IN_PROGRESS);
    else if (task.status === TaskStatus.IN_PROGRESS) onUpdateStatus(task.id, TaskStatus.DONE);
  };

  const handleGetTip = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (tip) return;
    
    setIsLoadingTip(true);
    try {
      const advice = await getTaskAdvice(task.title);
      setTip(advice);
    } finally {
      setIsLoadingTip(false);
    }
  };

  const statusColor = STATUS_COLORS[task.status];
  const isDone = task.status === TaskStatus.DONE;

  return (
    <div 
      className={`
        group relative bg-white rounded-2xl p-5 mb-4 
        border-2 ${isDone ? 'border-transparent opacity-60' : 'border-slate-100'} 
        shadow-sm hover:shadow-md transition-all duration-300
        ${isDone ? 'bg-slate-50' : ''}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          {/* Status Checkbox / Indicator */}
          <button 
            onClick={handleNextStatus}
            disabled={isDone}
            className={`mt-1 flex-shrink-0 transition-all duration-200 hover:scale-110 active:scale-90`}
          >
            {task.status === TaskStatus.DONE ? (
              <CheckCircle2 className="w-6 h-6 text-green-500 fill-green-100" />
            ) : task.status === TaskStatus.IN_PROGRESS ? (
              <Clock className="w-6 h-6 text-blue-500 fill-blue-50 animate-pulse-slow" />
            ) : (
              <Circle className="w-6 h-6 text-slate-300 hover:text-slate-400" />
            )}
          </button>

          <div className="flex-1">
             <h3 className={`font-bold text-lg text-slate-800 leading-tight transition-all ${isDone ? 'line-through text-slate-400' : ''}`}>
               {task.title}
             </h3>
             <div className="mt-2 flex items-center space-x-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${statusColor}`}>
                  {STATUS_LABELS[task.status]}
                </span>
             </div>
          </div>
        </div>

        <button 
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 p-1 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* AI Tip Section */}
      {!isDone && (
        <div className="mt-3 pl-9">
          {tip ? (
             <div className="bg-brand-cream border border-yellow-100 p-3 rounded-xl text-sm text-yellow-800 flex items-start space-x-2 animate-in fade-in slide-in-from-top-2">
               <Sparkles className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
               <span>{tip}</span>
             </div>
          ) : (
            <button 
              onClick={handleGetTip}
              disabled={isLoadingTip}
              className="text-xs font-semibold text-slate-400 hover:text-brand-yellowDark flex items-center space-x-1 transition-colors"
            >
              <Sparkles className={`w-3 h-3 ${isLoadingTip ? 'animate-spin' : ''}`} />
              <span>{isLoadingTip ? '正在思考...' : '给我点灵感'}</span>
            </button>
          )}
        </div>
      )}
      
      {/* Progress Bar visual for In Progress */}
      {task.status === TaskStatus.IN_PROGRESS && (
        <div className="absolute bottom-0 left-6 right-6 h-1 bg-blue-100 rounded-full overflow-hidden">
           <div className="h-full bg-blue-400 w-1/2 animate-[shimmer_2s_infinite] rounded-full"></div>
        </div>
      )}
    </div>
  );
};

export default TaskCard;