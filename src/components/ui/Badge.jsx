import PropTypes from 'prop-types';

const VARIANTS = {
  default:  'bg-white/5 text-slate-300 border border-white/10',
  indigo:   'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25',
  success:  'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
  warning:  'bg-amber-500/15 text-amber-400 border border-amber-500/25',
  danger:   'bg-red-500/15 text-red-400 border border-red-500/25',
  info:     'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25',
  purple:   'bg-purple-500/15 text-purple-400 border border-purple-500/25',
  pink:     'bg-pink-500/15 text-pink-400 border border-pink-500/25',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${VARIANTS[variant] || VARIANTS.default} ${className}`}>
      {children}
    </span>
  );
}

Badge.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(Object.keys(VARIANTS)),
  className: PropTypes.string,
};
