import PropTypes from 'prop-types';
import { motion } from 'framer-motion';

export function Progress({ value = 0, color = '#6366F1', height = 6, className = '', showLabel = false }) {
  const pct = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>התקדמות</span>
          <span>{Math.round(pct)}%</span>
        </div>
      )}
      <div
        className="w-full rounded-full overflow-hidden bg-white/[0.06]"
        style={{ height }}
      >
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 60, damping: 15 }}
          style={{
            background: `linear-gradient(90deg, ${color}aa, ${color})`,
            boxShadow: pct > 0 ? `0 0 8px ${color}60` : 'none',
          }}
        />
      </div>
    </div>
  );
}

Progress.propTypes = {
  value: PropTypes.number,
  color: PropTypes.string,
  height: PropTypes.number,
  className: PropTypes.string,
  showLabel: PropTypes.bool,
};
