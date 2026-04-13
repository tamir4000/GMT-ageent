import { create } from 'zustand';

const useAppStore = create((set, get) => ({
  // Navigation
  screen: 'onboarding', // 'onboarding' | 'dashboard'
  selectedProfession: null,

  // Mission state
  isRunning: false,
  progress: 0,
  currentTask: '',

  // Agent states: { [agentId]: 'idle' | 'working' | 'done' | 'error' }
  agentStates: {},
  agentTaskCounts: {},

  // Emails
  emails: [],

  // Activity log
  logs: [],

  // Leads
  leads: [],
  emailsSent: {},

  // Report
  report: null,

  // Actions
  selectProfession: (profession) =>
    set({
      selectedProfession: profession,
      screen: 'dashboard',
      emails: [],
      logs: [],
      leads: [],
      report: null,
      agentStates: {},
      agentTaskCounts: {},
      isRunning: false,
      progress: 0,
      currentTask: '',
    }),

  goToOnboarding: () =>
    set({
      screen: 'onboarding',
      selectedProfession: null,
      emails: [],
      logs: [],
      leads: [],
      report: null,
      agentStates: {},
      agentTaskCounts: {},
      isRunning: false,
      progress: 0,
      currentTask: '',
    }),

  setRunning: (val) => set({ isRunning: val }),
  setProgress: (val) => set({ progress: val }),
  setCurrentTask: (task) => set({ currentTask: task }),

  setAgentState: (agentId, state) =>
    set((s) => ({ agentStates: { ...s.agentStates, [agentId]: state } })),

  incrementAgentTask: (agentId) =>
    set((s) => ({
      agentTaskCounts: {
        ...s.agentTaskCounts,
        [agentId]: (s.agentTaskCounts[agentId] || 0) + 1,
      },
    })),

  addEmail: (email) =>
    set((s) => ({
      emails: [
        {
          id: Date.now() + Math.random(),
          timestamp: new Date(),
          direction: 'outgoing',
          ...email,
        },
        ...s.emails,
      ],
    })),

  addLog: (log) =>
    set((s) => ({
      logs: [
        {
          id: Date.now() + Math.random(),
          timestamp: new Date(),
          type: 'info',
          ...log,
        },
        ...s.logs,
      ],
    })),

  addLeads: (newLeads) =>
    set((s) => ({
      leads: [
        ...s.leads,
        ...newLeads.map((l, i) => ({
          id: `lead_${Date.now()}_${i}`,
          ...l,
        })),
      ],
    })),

  markEmailSent: (leadId) =>
    set((s) => ({ emailsSent: { ...s.emailsSent, [leadId]: true } })),

  setReport: (report) => set({ report }),

  resetMission: () =>
    set({
      emails: [],
      logs: [],
      leads: [],
      report: null,
      agentStates: {},
      agentTaskCounts: {},
      isRunning: false,
      progress: 0,
      currentTask: '',
    }),
}));

export default useAppStore;
