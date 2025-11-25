import React, { useState, useEffect } from 'react';
import { SalaryConfig } from '../types';
import { X, Save, Key } from 'lucide-react';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  config: SalaryConfig;
  onSave: (newConfig: SalaryConfig) => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose, config, onSave }) => {
  const [formData, setFormData] = useState<SalaryConfig>(config);
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleSave = () => {
    onSave(formData);
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim());
      // Trigger a reload to re-init AI service or handle via callback. 
      // For simplicity, we just save it. The App component will pick it up or re-init.
      window.location.reload(); 
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-slate-800">设置</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* API Key Section */}
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
             <label className="block text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2">
                <Key className="w-4 h-4" />
                Gemini API Key
             </label>
             <input 
                type="password" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="在此粘贴你的 API Key"
                className="w-full bg-white border border-indigo-200 text-indigo-900 text-sm rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
             />
             <p className="text-[10px] text-indigo-400 mt-1">仅存储在本地浏览器中，用于 AI 功能。</p>
          </div>

          <hr className="border-slate-100" />

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">月薪 (RMB)</label>
            <input 
              type="number" 
              name="monthlySalary" 
              value={formData.monthlySalary} 
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-mono text-lg rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">月工作天数</label>
                <input 
                  type="number" 
                  name="workingDaysPerMonth" 
                  value={formData.workingDaysPerMonth} 
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-yellow outline-none"
                />
             </div>
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">日工作时长</label>
                <input 
                  type="number" 
                  name="workingHoursPerDay" 
                  value={formData.workingHoursPerDay} 
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-yellow outline-none"
                />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">上班时间 (点)</label>
                <input 
                  type="number" 
                  name="startHour" 
                  value={formData.startHour} 
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-yellow outline-none"
                />
             </div>
             <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">下班时间 (点)</label>
                <input 
                  type="number" 
                  name="endHour" 
                  value={formData.endHour} 
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-yellow outline-none"
                />
             </div>
          </div>
        </div>

        <div className="p-6 pt-2">
          <button 
            onClick={handleSave}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center space-x-2 hover:bg-slate-800 active:scale-95 transition-all shadow-lg"
          >
            <Save className="w-5 h-5" />
            <span>保存设置</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsDialog;