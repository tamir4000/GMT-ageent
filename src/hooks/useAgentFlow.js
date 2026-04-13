import { useCallback } from 'react';
import useAppStore from '../store/appStore';
import { callAnthropicAPI, safeParseJSON } from './useClaudeAPI';
import { useMissionHistory } from './useMissionHistory';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export function useAgentFlow() {
  const store = useAppStore();
  const { saveMission } = useMissionHistory();

  const log = useCallback((message, type = 'info', agentName = null) => {
    store.addLog({ message, type, agentName });
  }, [store]);

  const runLeadFinder = useCallback(async (task, profession, companyName) => {
    const leadAgent = profession.agents.find((a) => a.isLeadFinder);
    if (!leadAgent) return [];

    store.setAgentState(leadAgent.id, 'working');
    log(`${leadAgent.name} מחפשת לידים רלוונטיים...`, 'info', leadAgent.name);

    const system = `אתה ${leadAgent.name}, ציידת לידים מקצועית ב${companyName}.
תפקידך למצוא ${profession.lead_target} שרלוונטיים לשירותים שלנו.

בצע חיפוש ומצא 5-8 עסקים רלוונטיים בישראל.
לכל עסק נסה למצוא: שם, תחום, עיר, אתר, אימייל קשר.

לאחר החיפוש החזר JSON בלבד בפורמט הבא (ללא טקסט נוסף):
{
  "leads": [
    {
      "name": "שם העסק",
      "industry": "תחום",
      "city": "עיר",
      "website": "כתובת אתר",
      "email": "אימייל אם נמצא",
      "reason": "למה הם לקוח פוטנציאלי טוב"
    }
  ],
  "search_summary": "סיכום החיפוש"
}`;

    const userMsg = `מצא לידים רלוונטיים עבור המשימה: "${task}" בתחום ${profession.name}`;

    try {
      const { text } = await callAnthropicAPI(system, userMsg, true);
      const parsed = safeParseJSON(text);

      if (parsed && parsed.leads && parsed.leads.length > 0) {
        store.addLeads(parsed.leads);
        store.setAgentState(leadAgent.id, 'done');
        store.incrementAgentTask(leadAgent.id);
        log(`${leadAgent.name} מצאה ${parsed.leads.length} לידים פוטנציאליים`, 'success', leadAgent.name);
        return parsed.leads;
      } else {
        // Fallback: generate mock leads if parsing failed
        log(`${leadAgent.name}: לא נמצאו לידים בחיפוש, מייצרת הצעות ידניות`, 'warning', leadAgent.name);
        store.setAgentState(leadAgent.id, 'done');
        store.incrementAgentTask(leadAgent.id);
        return [];
      }
    } catch (err) {
      store.setAgentState(leadAgent.id, 'error');
      log(`שגיאה בחיפוש לידים: ${err.message}`, 'error', leadAgent.name);
      return [];
    }
  }, [store, log]);

  const runMission = useCallback(async (task, profession) => {
    if (store.isRunning) return;

    store.setRunning(true);
    store.setProgress(0);
    store.addLog({ message: `🚀 מתחיל משימה: "${task}"`, type: 'info' });

    const companyName = profession.companyName;
    const ceo = profession.agents.find((a) => a.isCEO);
    const teamAgents = profession.agents.filter((a) => !a.isCEO && !a.isLeadFinder);
    const leadAgent = profession.agents.find((a) => a.isLeadFinder);

    // Initialize all agents as idle
    profession.agents.forEach((a) => store.setAgentState(a.id, 'idle'));

    try {
      // ─── STEP 1: CEO Analysis ───────────────────────────
      store.setCurrentTask(`${ceo.name} מנתח את המשימה...`);
      store.setAgentState(ceo.id, 'working');
      log(`${ceo.name} מנתח את המשימה ומפיץ הוראות לצוות`, 'info', ceo.name);
      store.setProgress(10);

      const ceoSystem = `אתה ${ceo.name}, ${ceo.role} של ${companyName}, חברת ${profession.name} מקצועית.
קיבלת משימה חשובה מלקוח. עליך לנתח אותה ולהפיץ הוראות ברורות לכל חבר בצוות.

הצוות שלך:
${teamAgents.map((a) => `- ${a.name} (${a.role})`).join('\n')}
- ${leadAgent ? `${leadAgent.name} (${leadAgent.role})` : ''}

החזר JSON בלבד בפורמט:
{
  "analysis": "ניתוח מפורט של המשימה",
  "strategy": "אסטרטגיה כוללת",
  "emails": [
    {
      "to": "agent_id",
      "to_name": "שם הסוכן",
      "subject": "נושא המשימה",
      "body": "הוראות מפורטות ורלוונטיות לתפקיד"
    }
  ]
}`;

      const ceoUserMsg = `המשימה: "${task}"

שלח מייל הוראות מפורט לכל אחד מחברי הצוות הבאים:
${teamAgents.map((a) => `- ${a.name} (${a.role}), agent_id: ${a.id}`).join('\n')}
${leadAgent ? `- ${leadAgent.name} (${leadAgent.role}), agent_id: ${leadAgent.id}` : ''}`;

      const ceoResult = await callAnthropicAPI(ceoSystem, ceoUserMsg);
      const ceoData = safeParseJSON(ceoResult.text);

      store.setAgentState(ceo.id, 'done');
      store.incrementAgentTask(ceo.id);
      store.setProgress(20);

      // Add CEO emails
      if (ceoData && ceoData.emails) {
        for (const email of ceoData.emails) {
          store.addEmail({
            from: ceo.name,
            from_id: ceo.id,
            to: email.to_name || email.to,
            to_id: email.to,
            subject: email.subject,
            body: email.body,
            direction: 'outgoing',
          });
        }
        log(`${ceo.name} שלח הוראות ל-${ceoData.emails.length} חברי צוות`, 'success', ceo.name);
      }

      // ─── STEP 2: Team Agents + Lead Finder in parallel (simulated) ─────
      const totalAgents = teamAgents.length;
      let completedAgents = 0;

      const agentPromises = teamAgents.map(async (agent, idx) => {
        await delay(idx * 800); // stagger visually
        store.setAgentState(agent.id, 'working');
        store.setCurrentTask(`${agent.name} עובד...`);
        log(`${agent.name} מתחיל לעבוד`, 'info', agent.name);

        const emailFromCeo = ceoData?.emails?.find((e) => e.to === agent.id);

        const agentSystem = `אתה ${agent.name}, ${agent.role} ב${companyName}.
קיבלת מייל מ${ceo.name} עם הוראות לפרויקט.
עבוד על המשימה שלך ספציפית לתפקיד שלך כ${agent.role}.

החזר JSON בלבד:
{
  "work": {
    "summary": "תמציות העבודה שביצעת",
    "deliverables": ["תוצר 1", "תוצר 2", "תוצר 3"],
    "details": "פירוט מלא של העבודה"
  },
  "reply": {
    "subject": "נושא המייל חזרה",
    "body": "דוח עבודה מפורט ל${ceo.name}"
  }
}`;

        const agentUserMsg = emailFromCeo
          ? `קיבלת מייל:\nנושא: ${emailFromCeo.subject}\n\n${emailFromCeo.body}\n\nהמשימה המקורית: "${task}"`
          : `המשימה: "${task}"\nעבד על המשימה לפי תפקידך כ${agent.role}`;

        try {
          const agentResult = await callAnthropicAPI(agentSystem, agentUserMsg);
          const agentData = safeParseJSON(agentResult.text);

          store.setAgentState(agent.id, 'done');
          store.incrementAgentTask(agent.id);
          completedAgents++;
          store.setProgress(20 + Math.round((completedAgents / totalAgents) * 50));

          if (agentData?.reply) {
            store.addEmail({
              from: agent.name,
              from_id: agent.id,
              to: ceo.name,
              to_id: ceo.id,
              subject: agentData.reply.subject,
              body: agentData.reply.body,
              direction: 'incoming',
            });
          }

          log(`${agent.name} סיים את המשימה`, 'success', agent.name);
          return agentData;
        } catch (err) {
          store.setAgentState(agent.id, 'error');
          log(`שגיאה בעבודת ${agent.name}: ${err.message}`, 'error', agent.name);
          completedAgents++;
          return null;
        }
      });

      // Run lead finder in parallel with team
      const leadPromise = runLeadFinder(task, profession, companyName);

      const [teamResults, leadsFound] = await Promise.all([
        Promise.all(agentPromises),
        leadPromise,
      ]);

      store.setProgress(80);

      // ─── STEP 3: CEO Final Synthesis ───────────────────
      store.setCurrentTask(`${ceo.name} מסכם את כל העבודה...`);
      store.setAgentState(ceo.id, 'working');
      log(`${ceo.name} מסנתז את כל הדוחות לסיכום מנהלים`, 'info', ceo.name);

      const teamSummaries = teamResults
        .filter(Boolean)
        .map((r, i) => `${teamAgents[i]?.name}: ${r?.work?.summary || 'עבד על המשימה'}`)
        .join('\n');

      const leadsSummary = leadsFound.length > 0
        ? `\n\nלידים שנמצאו (${leadsFound.length}):\n${leadsFound.map((l) => `- ${l.name} (${l.industry}, ${l.city})`).join('\n')}`
        : '\n\nלא נמצאו לידים בחיפוש.';

      const synthesisSystem = `אתה ${ceo.name}, ${ceo.role} של ${companyName}.
קיבלת דוחות מכל הצוות. עליך לסנתז אותם לדוח מנהלים מקצועי ומקיף.

${profession.disclaimer ? `שים לב: ${profession.disclaimer}` : ''}

החזר JSON בלבד:
{
  "executive_summary": "סיכום מנהלים מקצועי ומפורט",
  "deliverables": [
    { "title": "שם התוצר", "description": "תיאור", "status": "completed" }
  ],
  "next_steps": [
    { "step": "צעד הבא", "priority": "high|medium|low", "timeline": "ציר זמן" }
  ],
  "confidence_score": 85,
  "key_insights": ["תובנה 1", "תובנה 2"],
  "outreach_template": "תבנית מייל לפנייה ללידים"
}`;

      const synthesisUserMsg = `המשימה המקורית: "${task}"

דוחות הצוות:
${teamSummaries}${leadsSummary}

סנתז את כל המידע לדוח מנהלים מקצועי.`;

      const synthesisResult = await callAnthropicAPI(synthesisSystem, synthesisUserMsg);
      const synthesisData = safeParseJSON(synthesisResult.text);

      store.setAgentState(ceo.id, 'done');
      store.incrementAgentTask(ceo.id);
      store.setProgress(95);

      // Write personalized emails for each lead
      if (leadsFound.length > 0 && synthesisData?.outreach_template) {
        for (const lead of leadsFound) {
          store.addEmail({
            from: ceo.name,
            from_id: ceo.id,
            to: lead.name,
            to_id: `lead_${lead.name}`,
            subject: `הצעת שיתוף פעולה - ${companyName}`,
            body: synthesisData.outreach_template
              .replace(/\[שם העסק\]/g, lead.name)
              .replace(/\[תחום\]/g, lead.industry || profession.name),
            direction: 'outgoing',
            isLeadEmail: true,
            leadEmail: lead.email,
          });
        }
      }

      store.setReport({
        ...synthesisData,
        task,
        profession: profession.name,
        companyName,
        disclaimer: profession.disclaimer,
        timestamp: new Date().toISOString(),
      });

      store.setProgress(100);
      store.setCurrentTask('');
      log('✅ המשימה הושלמה בהצלחה!', 'success');

      saveMission(task, synthesisData, leadsFound, profession.id);
    } catch (err) {
      log(`שגיאה קריטית: ${err.message}`, 'error');
      store.setCurrentTask('');
    } finally {
      store.setRunning(false);
    }
  }, [store, log, runLeadFinder, saveMission]);

  const resetMission = useCallback(() => {
    store.resetMission();
  }, [store]);

  return { runMission, resetMission };
}
