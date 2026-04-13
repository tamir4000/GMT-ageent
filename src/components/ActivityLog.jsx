import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import useAppStore from '../store/appStore';

const LOG_ICONS = {
  info:    { icon: Info,          color: '#6366F1' },
  success: { icon: CheckCircle,   color: '#10B981' },
  warning: { icon: AlertTriangle, color: '#F59E0B' },
  error:   { icon: XCircle,       color: '#EF4444' },
};

function formatTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function ActivityLog() {
  const logs = useAppStore((s) => s.logs);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length]);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#131D35] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <h2 className="font-bold text-slate-200 text-sm flex items-center gap-2">
          <Activity size={16} className="text-emerald-400" />
          יומן פעילות
        </h2>
        {logs.length > 0 && (
          <span className="text-xs text-slate-600">{logs.length} אירועים</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 max-h-[300px]">
        <AnimatePresence initial={false}>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity size={24} className="text-slate-700 mb-2" />
              <p className="text-slate-600 text-xs">ממתין להפעלת משימה...</p>
            </div>
          ) : (
            [...logs].reverse().map((log) => {
              const config = LOG_ICONS[log.type] || LOG_ICONS.info;
              const Icon = config.icon;
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start gap-2 py-1.5 px-2 rounded-lg hover:bg-white/[0.02] transition-colors"
                >
                  <Icon size={13} style={{ color: config.color }} className="flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    {log.agentName && (
                      <span
                        className="text-[11px] font-semibold ml-1"
                        style={{ color: config.color }}
                      >
                        {log.agentName}:
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{log.message}</span>
                  </div>
                  <span className="text-[10px] text-slate-700 flex-shrink-0 font-mono">
                    {formatTime(log.timestamp)}
                  </span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
