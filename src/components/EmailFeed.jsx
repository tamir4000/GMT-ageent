import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ChevronDown, ChevronUp, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Badge } from './ui/Badge';
import useAppStore from '../store/appStore';

function formatTime(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
}

function EmailItem({ email }) {
  const [expanded, setExpanded] = useState(false);
  const isIncoming = email.direction === 'incoming';

  return (
    <motion.div
      initial={{ opacity: 0, x: isIncoming ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="border border-white/[0.06] rounded-xl overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-start gap-3 p-3 hover:bg-white/[0.02] transition-colors cursor-pointer text-right"
      >
        {/* Avatar */}
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/25 flex items-center justify-center text-xs font-bold text-indigo-400">
          {(email.from || '?').charAt(0)}
        </div>

        <div className="flex-1 min-w-0">
          {/* Row 1: from + direction */}
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-semibold text-slate-200 truncate">{email.from}</span>
            {isIncoming ? (
              <ArrowDownLeft size={12} className="text-emerald-400 flex-shrink-0" />
            ) : (
              <ArrowUpRight size={12} className="text-indigo-400 flex-shrink-0" />
            )}
            <Badge variant={isIncoming ? 'success' : 'indigo'} className="flex-shrink-0">
              {isIncoming ? 'נכנס' : 'יוצא'}
            </Badge>
          </div>

          {/* Row 2: to */}
          <div className="text-xs text-slate-600 mb-1">
            אל: <span className="text-slate-500">{email.to}</span>
          </div>

          {/* Row 3: subject */}
          <div className="text-xs font-medium text-slate-300 truncate">{email.subject}</div>
        </div>

        <div className="flex-shrink-0 flex flex-col items-end gap-1">
          <span className="text-[10px] text-slate-600">{formatTime(email.timestamp)}</span>
          {expanded
            ? <ChevronUp size={14} className="text-slate-600" />
            : <ChevronDown size={14} className="text-slate-600" />
          }
        </div>
      </button>

      {/* Body */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-1 border-t border-white/[0.04]">
              <p className="text-sm text-slate-400 whitespace-pre-wrap leading-relaxed">
                {email.body}
              </p>
              {email.isLeadEmail && email.leadEmail && (
                <a
                  href={`mailto:${email.leadEmail}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`}
                  className="inline-flex items-center gap-1 mt-3 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  <Mail size={12} />
                  שלח מייל זה
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

EmailItem.propTypes = {
  email: PropTypes.object.isRequired,
};

export function EmailFeed() {
  const emails = useAppStore((s) => s.emails);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#131D35] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <h2 className="font-bold text-slate-200 text-sm flex items-center gap-2">
          <Mail size={16} className="text-indigo-400" />
          תיבת מיילים פנימית
        </h2>
        {emails.length > 0 && (
          <Badge variant="indigo">{emails.length}</Badge>
        )}
      </div>

      {/* Email list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[420px]">
        <AnimatePresence>
          {emails.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <Mail size={32} className="text-slate-700 mb-3" />
              <p className="text-slate-600 text-sm">אין מיילים עדיין</p>
              <p className="text-slate-700 text-xs mt-1">הפעל משימה כדי לראות את תקשורת הצוות</p>
            </motion.div>
          ) : (
            emails.map((email) => (
              <EmailItem key={email.id} email={email} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
