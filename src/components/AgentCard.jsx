import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Loader2, Clock } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Progress } from './ui/Progress';
import useAppStore from '../store/appStore';

const STATUS_CONFIG = {
  idle:    { label: 'ממתין',     color: '#64748B', icon: Clock,       variant: 'default' },
  working: { label: 'עובד...',   color: '#6366F1', icon: Loader2,     variant: 'indigo'  },
  done:    { label: 'הושלם',     color: '#10B981', icon: CheckCircle, variant: 'success' },
  error:   { label: 'שגיאה',     color: '#EF4444', icon: AlertCircle, variant: 'danger'  },
};

export function AgentCard({ agent }) {
  const agentState = useAppStore((s) => s.agentStates[agent.id] || 'idle');
  const taskCount = useAppStore((s) => s.agentTaskCounts[agent.id] || 0);

  const status = STATUS_CONFIG[agentState] || STATUS_CONFIG.idle;
  const StatusIcon = status.icon;
  const isWorking = agentState === 'working';
  const isDone = agentState === 'done';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="relative rounded-xl border border-white/[0.06] bg-[#131D35] p-4 overflow-hidden"
    >
      {/* Working glow overlay */}
      <AnimatePresence>
        {isWorking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 0%, ${agent.color}15 0%, transparent 70%)`,
              boxShadow: `inset 0 0 0 1px ${agent.color}25`,
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative">
        {/* Header row */}
        <div className="flex items-start gap-3 mb-3">
          {/* Avatar */}
          <motion.div
            animate={isWorking ? { boxShadow: [`0 0 0 0 ${agent.color}60`, `0 0 0 8px ${agent.color}00`] } : {}}
            transition={isWorking ? { duration: 1.5, repeat: Infinity } : {}}
            className="relative flex-shrink-0"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold text-white"
              style={{ background: `linear-gradient(135deg, ${agent.color}dd, ${agent.color}88)` }}
            >
              {agent.initials}
            </div>
            {/* Status dot */}
            <div
              className={`absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#131D35] ${isWorking ? 'blink' : ''}`}
              style={{ background: status.color }}
            />
          </motion.div>

          {/* Name + role */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-100 text-sm leading-tight truncate">{agent.name}</div>
            <div className="text-slate-500 text-xs mt-0.5 truncate">{agent.role}</div>
          </div>

          {/* Status icon */}
          <motion.div
            animate={isWorking ? { rotate: 360 } : {}}
            transition={isWorking ? { duration: 1.5, repeat: Infinity, ease: 'linear' } : {}}
          >
            <StatusIcon size={16} style={{ color: status.color }} />
          </motion.div>
        </div>

        {/* Dept + status badges */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Badge variant="default">{agent.dept}</Badge>
          <Badge variant={status.variant}>{status.label}</Badge>
          {agent.isCEO && <Badge variant="indigo">מנהל</Badge>}
          {agent.isLeadFinder && <Badge variant="warning">לידים</Badge>}
        </div>

        {/* Progress bar */}
        <Progress
          value={isDone ? 100 : isWorking ? 65 : 0}
          color={agent.color}
          height={3}
          className="mb-2"
        />

        {/* Task count */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-slate-600">משימות שהושלמו</span>
          <span className="text-xs font-bold" style={{ color: taskCount > 0 ? agent.color : '#64748B' }}>
            {taskCount}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

AgentCard.propTypes = {
  agent: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    dept: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired,
    initials: PropTypes.string.isRequired,
    isCEO: PropTypes.bool,
    isLeadFinder: PropTypes.bool,
  }).isRequired,
};
