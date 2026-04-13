import { useCallback } from 'react';

const HISTORY_KEY = 'agentflow_history';
const MAX_HISTORY = 5;

export function useMissionHistory() {
  const loadHistory = useCallback(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, []);

  const saveMission = useCallback((task, report, leads, professionId) => {
    try {
      const history = loadHistory();
      const entry = {
        id: Date.now(),
        task,
        professionId,
        report,
        leads: leads || [],
        timestamp: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // silently fail
    }
  }, [loadHistory]);

  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // silently fail
    }
  }, []);

  return { saveMission, loadHistory, clearHistory };
}
