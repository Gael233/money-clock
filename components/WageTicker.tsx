import React, { useEffect, useState, useMemo } from 'react';
import { SalaryConfig } from '../types';
import { Coins, Clock } from 'lucide-react';

interface WageTickerProps {
  config: SalaryConfig;
}

const WageTicker: React.FC<WageTickerProps> = ({ config }) => {
  const [now, setNow] = useState(new Date());
  
  // Update time every 100ms for smooth effect
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const metrics = useMemo(() => {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentSecond = now.getSeconds();
    const currentMs = now.getMilliseconds();

    const startInSeconds = config.startHour * 3600;
    const endInSeconds = config.endHour * 3600;
    const nowInSeconds = (currentHour * 3600) + (currentMinute * 60) + currentSecond + (currentMs / 1000);

    const isWorking = currentHour >= config.startHour && currentHour < config.endHour;
    
    // Calculate per-second rate
    // Monthly / Days / Hours / 3600
    const ratePerSecond = config.monthlySalary / config.workingDaysPerMonth / config.workingHoursPerDay / 3600;

    let secondsWorked = 0;
    if (currentHour < config.startHour) {
      secondsWorked = 0;
    } else if (currentHour >= config.endHour) {
      secondsWorked = (config.endHour - config.startHour) * 3600;
    } else {
      secondsWorked = nowInSeconds - startInSeconds;
    }
    
    // Prevent negative calculations if something is off
    secondsWorked = Math.max(0, secondsWorked);

    const earnedToday = secondsWorked * ratePerSecond;

    return {
      earnedToday,
      secondsWorked,
      isWorking
    };
  }, [now, config]);

  // Format time worked as HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative overflow-hidden bg-brand-yellow rounded-[2.5rem] p-8 shadow-xl shadow-yellow-200/50 transform transition-all hover:scale-[1.01] duration-300">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-300 rounded-full mix-blend-multiply filter blur-2xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full mix-blend-overlay filter blur-xl opacity-30 translate-y-1/2 -translate-x-1/2"></div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-4">
        <div className="flex items-center space-x-2 text-yellow-900/70 font-bold uppercase tracking-widest text-sm">
          <Clock className="w-4 h-4" />
          <span>今日搬砖时长</span>
        </div>
        
        <div className="text-4xl font-black text-yellow-900 font-mono tracking-wider bg-white/30 px-6 py-2 rounded-2xl backdrop-blur-sm">
          {formatTime(metrics.secondsWorked)}
        </div>

        <div className="mt-6 flex flex-col items-center">
            <span className="text-yellow-900/70 font-bold text-sm mb-1">今日已赚 (RMB)</span>
            <div className="flex items-baseline space-x-1">
                <span className="text-2xl text-yellow-900 font-bold">¥</span>
                <span className="text-6xl font-black text-slate-800 tabular-nums tracking-tight drop-shadow-sm">
                    {metrics.earnedToday.toFixed(4)}
                </span>
            </div>
        </div>

        <div className={`mt-4 px-4 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1.5 ${metrics.isWorking ? 'bg-green-500 text-white animate-pulse' : 'bg-slate-400 text-white'}`}>
            <Coins className="w-3 h-3" />
            <span>{metrics.isWorking ? '正在入账中...' : '非工作时间'}</span>
        </div>
      </div>
    </div>
  );
};

export default WageTicker;