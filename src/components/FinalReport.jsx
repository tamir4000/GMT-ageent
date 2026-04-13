import { useState } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import {
  FileText, CheckSquare, ArrowRight, TrendingUp,
  Copy, CheckCircle, AlertTriangle, Star,
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

const PRIORITY_CONFIG = {
  high:   { label: 'גבוהה', variant: 'danger',  icon: '🔴' },
  medium: { label: 'בינונית', variant: 'warning', icon: '🟡' },
  low:    { label: 'נמוכה',  variant: 'success', icon: '🟢' },
};

export function FinalReport({ report }) {
  const [copied, setCopied] = useState(false);

  if (!report) return null;

  const confidenceColor =
    report.confidence_score >= 80 ? '#10B981' :
    report.confidence_score >= 60 ? '#F59E0B' : '#EF4444';

  const handleCopy = () => {
    const text = [
      `דוח מנהלים - ${report.companyName}`,
      `משימה: ${report.task}`,
      `תחום: ${report.profession}`,
      `ציון ביטחון: ${report.confidence_score}%`,
      '',
      '━━ סיכום מנהלים ━━',
      report.executive_summary,
      '',
      '━━ תוצרים ━━',
      ...(report.deliverables || []).map((d) => `✓ ${d.title}: ${d.description}`),
      '',
      '━━ צעדים הבאים ━━',
      ...(report.next_steps || []).map((s) => `→ [${s.priority}] ${s.step}`),
      '',
      ...(report.key_insights?.length ? ['━━ תובנות מרכזיות ━━', ...report.key_insights.map((i) => `• ${i}`)] : []),
      report.disclaimer ? `\n⚠️ ${report.disclaimer}` : '',
    ].filter(Boolean).join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 80, damping: 15 }}
      className="rounded-xl border border-white/[0.06] bg-[#131D35] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]"
        style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08), transparent)' }}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
            <FileText size={18} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">דוח מנהלים</h2>
            <p className="text-xs text-slate-500 mt-0.5">{report.companyName} · {report.profession}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Confidence score */}
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: confidenceColor }}>
              {report.confidence_score}%
            </div>
            <div className="text-[10px] text-slate-600">ביטחון</div>
          </div>
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? <CheckCircle size={13} className="text-emerald-400" /> : <Copy size={13} />}
            {copied ? 'הועתק!' : 'העתק'}
          </Button>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Executive Summary */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-2">
            <TrendingUp size={13} />
            סיכום מנהלים
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed bg-white/[0.02] rounded-xl p-4 border border-white/[0.04]">
            {report.executive_summary}
          </p>
        </div>

        {/* Deliverables */}
        {report.deliverables && report.deliverables.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-2">
              <CheckSquare size={13} />
              תוצרים
            </h3>
            <div className="space-y-2">
              {report.deliverables.map((d, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
                >
                  <CheckCircle size={15} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-slate-200">{d.title}</div>
                    {d.description && (
                      <div className="text-xs text-slate-500 mt-0.5">{d.description}</div>
                    )}
                  </div>
                  {d.status && (
                    <Badge variant="success" className="mr-auto flex-shrink-0">
                      {d.status === 'completed' ? 'הושלם' : d.status}
                    </Badge>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Next Steps */}
        {report.next_steps && report.next_steps.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-2">
              <ArrowRight size={13} />
              צעדים הבאים
            </h3>
            <div className="space-y-2">
              {report.next_steps.map((step, i) => {
                const prio = PRIORITY_CONFIG[step.priority] || PRIORITY_CONFIG.medium;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
                  >
                    <span className="text-sm flex-shrink-0">{prio.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-200">{step.step}</div>
                      {step.timeline && (
                        <div className="text-xs text-slate-600 mt-0.5">{step.timeline}</div>
                      )}
                    </div>
                    <Badge variant={prio.variant} className="flex-shrink-0">{prio.label}</Badge>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Key Insights */}
        {report.key_insights && report.key_insights.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-2">
              <Star size={13} />
              תובנות מרכזיות
            </h3>
            <ul className="space-y-1.5">
              {report.key_insights.map((insight, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-2 text-sm text-slate-400"
                >
                  <span className="text-indigo-500 mt-0.5 flex-shrink-0">•</span>
                  {insight}
                </motion.li>
              ))}
            </ul>
          </div>
        )}

        {/* Disclaimer */}
        {report.disclaimer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
          >
            <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-400/80 leading-relaxed">{report.disclaimer}</p>
          </motion.div>
        )}

        {/* Timestamp */}
        <div className="text-xs text-slate-700 text-left">
          נוצר: {report.timestamp ? new Date(report.timestamp).toLocaleString('he-IL') : ''}
        </div>
      </div>
    </motion.div>
  );
}

FinalReport.propTypes = {
  report: PropTypes.shape({
    executive_summary: PropTypes.string,
    deliverables: PropTypes.array,
    next_steps: PropTypes.array,
    key_insights: PropTypes.array,
    confidence_score: PropTypes.number,
    task: PropTypes.string,
    profession: PropTypes.string,
    companyName: PropTypes.string,
    disclaimer: PropTypes.string,
    timestamp: PropTypes.string,
  }),
};
