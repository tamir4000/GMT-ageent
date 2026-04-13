import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { PROFESSIONS } from '../config/professions';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 15 } },
};

function ProfessionCard({ profession, onSelect }) {
  const Icon = profession.icon;
  return (
    <motion.div
      variants={item}
      whileHover={{ scale: 1.03, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(profession)}
      className="relative rounded-xl border border-white/[0.06] bg-[#131D35] p-5 cursor-pointer group overflow-hidden"
      style={{ transition: 'border-color 0.25s ease, box-shadow 0.25s ease' }}
    >
      {/* Glow on hover */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 0%, ${profession.color}20 0%, transparent 60%)` }}
      />

      {/* Top: icon + name */}
      <div className="flex items-start gap-3 mb-3">
        <div
          className="p-2.5 rounded-xl flex-shrink-0"
          style={{ background: `${profession.color}20`, border: `1px solid ${profession.color}30` }}
        >
          <Icon size={22} style={{ color: profession.color }} />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-base leading-tight">{profession.name}</h3>
          <p className="text-slate-500 text-xs mt-0.5">{profession.description}</p>
        </div>
      </div>

      {/* Agents list */}
      <div className="mt-3 pt-3 border-t border-white/[0.06]">
        <p className="text-[11px] text-slate-600 mb-2 font-medium uppercase tracking-wide">הצוות</p>
        <div className="flex flex-wrap gap-1">
          {profession.agents.slice(0, 5).map((agent) => (
            <span
              key={agent.id}
              className="px-2 py-0.5 rounded-full text-[11px] font-medium"
              style={{
                background: `${agent.color}18`,
                color: agent.color,
                border: `1px solid ${agent.color}25`,
              }}
            >
              {agent.name.split(' ')[0]}
            </span>
          ))}
          {profession.agents.length > 5 && (
            <span className="px-2 py-0.5 rounded-full text-[11px] text-slate-500 bg-white/5">
              +{profession.agents.length - 5}
            </span>
          )}
        </div>
      </div>

      {/* Arrow indicator */}
      <div
        className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ color: profession.color }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>
    </motion.div>
  );
}

ProfessionCard.propTypes = {
  profession: PropTypes.object.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export function ProfessionSelector({ onSelect }) {
  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 120 }}
          className="flex items-center justify-center gap-3 mb-6"
        >
          <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/30">
            <Zap size={32} className="text-indigo-400" />
          </div>
          <span className="text-4xl font-extrabold gradient-text tracking-tight">AgentFlow</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-slate-400 text-lg mb-2"
        >
          הצוות שלך, מופעל על ידי AI
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-bold text-slate-100 mb-3"
        >
          בחר את תחום העסק שלך
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-slate-500 text-base max-w-lg mx-auto"
        >
          בנה חברה וירטואלית שלמה עם סוכני AI מקצועיים המותאמים לתחום שלך
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-center gap-6 mt-6"
        >
          {[
            { label: 'תחומים', value: '10' },
            { label: 'סוכני AI', value: '60+' },
            { label: 'שפה', value: 'עברית' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-indigo-400">{stat.value}</div>
              <div className="text-xs text-slate-600">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {PROFESSIONS.map((profession) => (
          <ProfessionCard key={profession.id} profession={profession} onSelect={onSelect} />
        ))}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-10 text-slate-600 text-sm"
      >
        מופעל על ידי Claude AI · Anthropic
      </motion.p>
    </div>
  );
}

ProfessionSelector.propTypes = {
  onSelect: PropTypes.func.isRequired,
};
