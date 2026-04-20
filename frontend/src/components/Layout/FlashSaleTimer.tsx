import { useState, useEffect } from 'react';

interface Props {
  targetHour?: number; // hour of day for flash sale end
}

export default function FlashSaleTimer({ targetHour = 23 }: Props) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calcTime = () => {
      const now = new Date();
      const end = new Date();
      end.setHours(targetHour, 59, 59, 999);
      if (end <= now) end.setDate(end.getDate() + 1);
      const diff = Math.floor((end.getTime() - now.getTime()) / 1000);
      setTimeLeft({
        h: Math.floor(diff / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    calcTime();
    const t = setInterval(calcTime, 1000);
    return () => clearInterval(t);
  }, [targetHour]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-blue-200 font-medium">Kết thúc sau:</span>
      {[timeLeft.h, timeLeft.m, timeLeft.s].map((val, i) => (
        <span key={i} className="flex items-center gap-1">
          <span className="bg-white text-[#354f82] font-black text-sm px-2 py-0.5 rounded min-w-[2rem] text-center tabular-nums">
            {pad(val)}
          </span>
          {i < 2 && <span className="text-white font-bold text-sm">:</span>}
        </span>
      ))}
    </div>
  );
}
