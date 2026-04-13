import PropTypes from 'prop-types';

export function Card({ children, className = '', hover = false, onClick, style }) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={`rounded-xl border border-white/[0.06] bg-[#131D35] ${hover ? 'card-hover cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  hover: PropTypes.bool,
  onClick: PropTypes.func,
  style: PropTypes.object,
};
