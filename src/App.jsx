import { Component } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';
import { ProfessionSelector } from './components/ProfessionSelector';
import { AgentCard } from './components/AgentCard';
import { MissionControl } from './components/MissionControl';
import { EmailFeed } from './components/EmailFeed';
import { ActivityLog } from './components/ActivityLog';
import { LeadsPanel } from './components/LeadsPanel';
import { FinalReport } from './components/FinalReport';
import { Badge } from './components/ui/Badge';
import { useAgentFlow } from './hooks/useAgentFlow';
import useAppStore from './store/appStore';

// ─── Error Boundary ──────────────────────────────────────
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="max-w-md text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-slate-200 mb-2">שגיאה בטעינת האפליקציה</h2>
            <p className="text-slate-500 text-sm mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-sm cursor-pointer hover:bg-indigo-500/30 transition-colors"
            >
              טען מחדש
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Dashboard Header ─────────────────────────────────────
function DashboardHeader({ profession, onBack }) {
  const isRunning = useAppStore((s) => s.isRunning);

  return (
    <header className="glass sticky top-0 z-50 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
            <Zap size={18} className="text-indigo-400" />
          </div>
          <span className="font-extrabold text-slate-100 text-lg hidden sm:block">AgentFlow</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-center">
          <span className="font-semibold text-slate-200 text-sm">{profession.companyName}</span>
          <Badge variant="indigo">{profession.name}</Badge>
          <Badge variant="purple">AI Powered</Badge>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {isRunning ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 blink" />
                <span className="text-xs text-emerald-400 hidden sm:block">פעיל</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-slate-600" />
                <span className="text-xs text-slate-600 hidden sm:block">מוכן</span>
              </>
            )}
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-white/[0.06] transition-all cursor-pointer"
          >
            <ArrowRight size={13} />
            <span className="hidden sm:block">החלף תחום</span>
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Dashboard ───────────────────────────────────────────
function Dashboard({ profession }) {
  const { runMission, resetMission } = useAgentFlow();
  const report = useAppStore((s) => s.report);
  const leads = useAppStore((s) => s.leads);
  const goToOnboarding = useAppStore((s) => s.goToOnboarding);
  const currentTask = useAppStore((s) => s.currentTask);
  const isRunning = useAppStore((s) => s.isRunning);

  const handleRun = (task) => {
    runMission(task, profession);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <DashboardHeader profession={profession} onBack={goToOnboarding} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* LEFT COLUMN */}
          <div className="lg:col-span-1 space-y-5">
            <MissionControl
              profession={profession}
              onRun={handleRun}
              onReset={resetMission}
            />

            <div>
              <h2 className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3 px-1">
                הצוות שלך ({profession.agents.length} סוכנים)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                {profession.agents.map((agent, i) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 100 }}
                  >
                    <AgentCard agent={agent} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-2 space-y-5">
            <EmailFeed />
            <ActivityLog />

            <AnimatePresence>
              {leads.length > 0 && (
                <motion.div key="leads" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <LeadsPanel
                    companyName={profession.companyName}
                    task={currentTask || 'משימה'}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {report && (
                <motion.div key="report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <FinalReport report={report} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

// ─── App Root ────────────────────────────────────────────
export default function App() {
  const screen = useAppStore((s) => s.screen);
  const selectedProfession = useAppStore((s) => s.selectedProfession);
  const selectProfession = useAppStore((s) => s.selectProfession);

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        {screen === 'onboarding' ? (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.96 }}
            transition={{ duration: 0.35 }}
          >
            <ProfessionSelector onSelect={selectProfession} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.35 }}
          >
            {selectedProfession && <Dashboard profession={selectedProfession} />}
          </motion.div>
        )}
      </AnimatePresence>
    </ErrorBoundary>
  );
}
