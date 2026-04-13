import { useCallback } from 'react';
import useAppStore from '../store/appStore';

export function useLeads() {
  const leads = useAppStore((s) => s.leads);
  const emailsSent = useAppStore((s) => s.emailsSent);
  const addLeads = useAppStore((s) => s.addLeads);
  const markEmailSent = useAppStore((s) => s.markEmailSent);

  const exportToCSV = useCallback(() => {
    if (!leads.length) return;
    const headers = ['שם עסק', 'תחום', 'עיר', 'אתר', 'אימייל', 'סיבה'];
    const rows = leads.map((l) => [
      l.name || '',
      l.industry || '',
      l.city || '',
      l.website || '',
      l.email || '',
      l.reason || '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agentflow_leads_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [leads]);

  const generatePersonalizedEmail = useCallback((lead, companyName, task) => {
    return `שלום רב,\n\nאני פונה אליכם מ${companyName}.\n\nשמנו לב שחברת "${lead.name}" פעילה בתחום ${lead.industry || 'שלכם'} ${lead.city ? `ב${lead.city}` : ''}.\n\nבהתאם לצרכים שזיהינו, אנו מציעים פתרונות מותאמים אישית שיכולים לתרום משמעותית לצמיחת העסק שלכם.\n\nהמשימה שלנו: ${task}\n\nנשמח לקבוע שיחה קצרה להציג את הפתרון המתאים לכם.\n\nבברכה,\nצוות ${companyName}`;
  }, []);

  const sendEmailToAll = useCallback((companyName, task) => {
    const leadsWithEmail = leads.filter((l) => l.email);
    if (!leadsWithEmail.length) return;
    const emails = leadsWithEmail.map((l) => l.email).join(',');
    const subject = encodeURIComponent(`הצעת שיתוף פעולה מ${companyName}`);
    const body = encodeURIComponent(generatePersonalizedEmail({ name: 'שלכם', industry: '' }, companyName, task));
    window.open(`mailto:${emails}?subject=${subject}&body=${body}`, '_blank');
    leadsWithEmail.forEach((l) => markEmailSent(l.id));
  }, [leads, generatePersonalizedEmail, markEmailSent]);

  return {
    leads,
    emailsSent,
    addLeads,
    markEmailSent,
    exportToCSV,
    generatePersonalizedEmail,
    sendEmailToAll,
  };
}
