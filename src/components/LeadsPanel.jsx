import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Mail, Download, Send, ExternalLink, Search, CheckCircle } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { useLeads } from '../hooks/useLeads';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } },
};

function LeadRow({ lead, companyName, task }) {
  const { markEmailSent, emailsSent, generatePersonalizedEmail } = useLeads();
  const sent = emailsSent[lead.id];

  const handleSendEmail = () => {
    if (!lead.email) return;
    const subject = encodeURIComponent(`הצעת שיתוף פעולה מ${companyName}`);
    const body = encodeURIComponent(generatePersonalizedEmail(lead, companyName, task));
    window.open(`mailto:${lead.email}?subject=${subject}&body=${body}`, '_blank');
    markEmailSent(lead.id);
  };

  const handleSearchManually = () => {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(`${lead.name} ${lead.city || ''} contact email`)}`, '_blank');
  };

  return (
    <motion.tr
      variants={item}
      className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors"
    >
      {/* Business name */}
      <td className="px-4 py-3">
        <div className="font-semibold text-slate-200 text-sm">{lead.name}</div>
        {lead.website && (
          <a
            href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-0.5 transition-colors"
          >
            <ExternalLink size={10} />
            {lead.website}
          </a>
        )}
      </td>

      {/* Industry */}
      <td className="px-4 py-3">
        <span className="text-xs text-slate-400">{lead.industry || '—'}</span>
      </td>

      {/* City */}
      <td className="px-4 py-3">
        <span className="text-xs text-slate-400">{lead.city || '—'}</span>
      </td>

      {/* Email */}
      <td className="px-4 py-3">
        {lead.email ? (
          <span className="text-xs text-slate-300 font-mono">{lead.email}</span>
        ) : (
          <button
            onClick={handleSearchManually}
            className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <Search size={11} />
            חפש ידנית
          </button>
        )}
      </td>

      {/* Action */}
      <td className="px-4 py-3">
        {sent ? (
          <Badge variant="success">
            <CheckCircle size={10} />
            נשלח
          </Badge>
        ) : lead.email ? (
          <button
            onClick={handleSendEmail}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 transition-all cursor-pointer"
          >
            <Mail size={11} />
            שלח מייל
          </button>
        ) : (
          <span className="text-xs text-slate-600">אין אימייל</span>
        )}
      </td>
    </motion.tr>
  );
}

LeadRow.propTypes = {
  lead: PropTypes.object.isRequired,
  companyName: PropTypes.string.isRequired,
  task: PropTypes.string.isRequired,
};

export function LeadsPanel({ companyName, task }) {
  const { leads, exportToCSV, sendEmailToAll } = useLeads();
  const [showReason, setShowReason] = useState(null);

  if (leads.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 80, damping: 15 }}
      className="rounded-xl border border-white/[0.06] bg-[#131D35] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-red-400" />
          <h2 className="font-bold text-slate-200 text-base">לידים פוטנציאליים</h2>
          <Badge variant="danger">{leads.length} לידים</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={exportToCSV}>
            <Download size={13} />
            ייצא CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => sendEmailToAll(companyName, task)}
            disabled={leads.filter((l) => l.email).length === 0}
          >
            <Send size={13} />
            שלח לכולם
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/[0.06] text-right">
              {['שם עסק', 'תחום', 'עיר', 'אימייל', 'פעולה'].map((col) => (
                <th key={col} className="px-4 py-2.5 text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <motion.tbody variants={container} initial="hidden" animate="show">
            {leads.map((lead) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                companyName={companyName}
                task={task}
              />
            ))}
          </motion.tbody>
        </table>
      </div>

      {/* Summary bar */}
      <div className="px-5 py-3 border-t border-white/[0.06] flex items-center gap-4 text-xs text-slate-600">
        <span>{leads.filter((l) => l.email).length} עם אימייל</span>
        <span>{leads.filter((l) => !l.email).length} ללא אימייל</span>
        <span>{leads.filter((l) => l.website).length} עם אתר</span>
      </div>

      {/* Show reason tooltip if set */}
      <AnimatePresence>
        {showReason && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-5 pb-4 text-xs text-slate-500 italic"
          >
            {showReason}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

LeadsPanel.propTypes = {
  companyName: PropTypes.string.isRequired,
  task: PropTypes.string.isRequired,
};
