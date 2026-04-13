import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, RotateCcw, Zap, History, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/Button';
import { Progress } from './ui/Progress';
import { useMissionHistory } from '../hooks/useMissionHistory';
import useAppStore from '../store/appStore';

export function MissionControl({ profession, onRun, onReset }) {
  const [task, setTask] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [fastMode, setFastMode] = useState(false);

  const isRunning = useAppStore((s) => s.isRunning);
  const progress = useAppStore((s) => s.progress);
  const currentTask = useAppStore((s) => s.currentTask);

  const { loadHistory } = useMissionHistory();
  const history = loadHistory();

  const handleRun = () => {
    if (!task.trim() || isRunning) return;
    onRun(task.trim(), fastMode);
  };

  const handleHistorySelect = (entry) => {
    setTask(entry.task);
    setShowHistory(false);
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#131D35] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-slate-200 text-base flex items-center gap-2">
          <Rocket size={18} className="text-indigo-400" />
          מרכז בקרה
        </h2>
        <div className="flex items-center gap-2">
          {/* Fast mode toggle */}
          <button
            onClick={() => setFastMode((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 cursor-pointer ${
              fastMode
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-white/5 text-slate-500 border-white/10 hover:text-slate-300'
            }`}
          >
            <Zap size={12} />
            {fastMode ? 'מהיר' : 'מפורט'}
          </button>

          {/* Reset */}
          <Button variant="ghost" size="sm" onClick={onReset} disabled={isRunning}>
            <RotateCcw size={14} />
          </Button>
        </div>
      </div>

      {/* Task input */}
      <div className="relative mb-3">
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder={profession.placeholder}
          disabled={isRunning}
          rows={3}
          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.05] transition-all duration-200 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) handleRun();
          }}
        />
        <div className="absolute bottom-2 left-3 text-xs text-slate-700">Ctrl+Enter להפעלה</div>
      </div>

      {/* Run button */}
      <motion.button
        onClick={handleRun}
        disabled={!task.trim() || isRunning}
        whileTap={{ scale: 0.97 }}
        whileHover={!task.trim() || isRunning ? {} : { scale: 1.02 }}
        className="w-full py-3 rounded-lg font-bold text-sm text-white relative overflow-hidden cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          background: isRunning
            ? 'linear-gradient(135deg, #4338CA, #3730A3)'
            : 'linear-gradient(135deg, #6366F1, #4F46E5)',
          boxShadow: task.trim() && !isRunning ? '0 0 20px rgba(99,102,241,0.35)' : 'none',
        }}
      >
        <AnimatePresence mode="wait">
          {isRunning ? (
            <motion.span
              key="running"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Zap size={16} />
              </motion.div>
              {currentTask || 'הצוות עובד...'}
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <Rocket size={16} />
              הפעל צוות
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Progress */}
      <AnimatePresence>
        {isRunning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3"
          >
            <Progress value={progress} color="#6366F1" height={6} showLabel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 0 && (
        <div className="mt-4 border-t border-white/[0.06] pt-4">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer w-full"
          >
            <History size={13} />
            <span>היסטוריה ({history.length})</span>
            {showHistory ? <ChevronUp size={13} className="mr-auto" /> : <ChevronDown size={13} className="mr-auto" />}
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 space-y-1 overflow-hidden"
              >
                {history.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => handleHistorySelect(entry)}
                    className="w-full text-right px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-colors cursor-pointer truncate block"
                  >
                    {entry.task}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

MissionControl.propTypes = {
  profession: PropTypes.object.isRequired,
  onRun: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
};
