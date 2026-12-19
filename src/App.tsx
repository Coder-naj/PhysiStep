import React, { useState, useEffect } from 'react';
import { GravityConstant } from './types';
import { AiProblemSolver } from './components/ai/AiProblemSolver';
import { MotionSolver } from './components/solvers/MotionSolver';
import { ForceSolver } from './components/solvers/ForceSolver';
import { WorkEnergySolver } from './components/solvers/WorkEnergySolver';
import { FormulaCheatSheet } from './components/cheatsheet/FormulaCheatSheet';
import { UnitConverter } from './components/tools/UnitConverter';
import { PhysicsQuiz } from './components/quiz/PhysicsQuiz';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { ThemeToggle } from './components/theme/ThemeToggle';
import { AndroidModal } from './components/android/AndroidModal';
import { RecentToolsProvider, useRecentTools } from './context/RecentToolsContext';
import { SettingsMenu } from './components/navigation/SettingsMenu';
import { RecentlyUsedSidebar } from './components/navigation/RecentlyUsedSidebar';
import { RecentlyUsedRibbon } from './components/navigation/RecentlyUsedRibbon';
import { TabType, findToolByTabAndSubtopic } from './types/recentTools';
import { downloadLogFile } from './utils/logger';
import { 
  Sparkles, 
  Activity, 
  Sliders, 
  Zap, 
  BookOpen, 
  ArrowRightLeft,
  Atom, 
  GraduationCap,
  Languages,
  BrainCircuit,
  Sun,
  Moon
} from 'lucide-react';

const VALID_TABS: TabType[] = ['ai_solver', 'motion', 'force', 'energy', 'quiz', 'unit_converter', 'cheatsheet'];

// Supports PWA shortcuts such as "./?tab=quiz"
function initialTab(): TabType {
  try {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t && (VALID_TABS as string[]).includes(t)) return t as TabType;
  } catch {
    /* ignore */
  }
  return 'ai_solver';
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [motionSubtopic, setMotionSubtopic] = useState<'1d' | 'projectile' | 'circular'>('1d');
  const [forceMode, setForceMode] = useState<'flat_friction' | 'inclined_plane'>('flat_friction');
  const [energyTopic, setEnergyTopic] = useState<'work' | 'conservation' | 'power'>('conservation');
  const [unitCategory, setUnitCategory] = useState<string>('speed');
  const [cheatsheetTopic, setCheatsheetTopic] = useState<string>('All');

  const [gravity, setGravity] = useState<GravityConstant>(9.8);
  const [showAndroidModal, setShowAndroidModal] = useState<boolean>(false);
  const { t, language, setLanguage, isBangla } = useLanguage();
  const { setNavigationHandler, logToolAccess } = useRecentTools();
  const { isDark, toggleTheme } = useTheme();

  // Register navigation handler so clicks inside Recently Used smoothly activate the target solver & subtopic
  useEffect(() => {
    setNavigationHandler(({ tab, subtopic }) => {
      setActiveTab(tab);
      if (tab === 'motion' && subtopic) {
        setMotionSubtopic(subtopic as '1d' | 'projectile' | 'circular');
      } else if (tab === 'force' && subtopic) {
        setForceMode(subtopic as 'flat_friction' | 'inclined_plane');
      } else if (tab === 'energy' && subtopic) {
        setEnergyTopic(subtopic as 'work' | 'conservation' | 'power');
      } else if (tab === 'unit_converter' && subtopic) {
        setUnitCategory(subtopic);
      } else if (tab === 'cheatsheet' && subtopic) {
        setCheatsheetTopic(subtopic);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, [setNavigationHandler]);

  const handleTabChange = (tabId: TabType) => {
    setActiveTab(tabId);
    let currentSubtopic: string | undefined = undefined;
    if (tabId === 'motion') currentSubtopic = motionSubtopic;
    else if (tabId === 'force') currentSubtopic = forceMode;
    else if (tabId === 'energy') currentSubtopic = energyTopic;
    else if (tabId === 'unit_converter') currentSubtopic = unitCategory;
    else if (tabId === 'cheatsheet') currentSubtopic = cheatsheetTopic;

    const tool = findToolByTabAndSubtopic(tabId, currentSubtopic);
    if (tool) {
      logToolAccess(tool.id);
    }
  };

  return (
    <div className="ps-aurora min-h-screen text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-slate-950/75 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl ps-brand-grad flex items-center justify-center shadow-lg shadow-violet-500/25 shrink-0">
              <Atom className="w-6 h-6 text-slate-950 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">
                  Physi<span className="ps-brand-text">Step</span>
                </span>
                <span className="hidden sm:inline text-[10px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 px-1.5 py-0.5 rounded-full font-mono font-semibold">
                  {isBangla ? 'SSC · HSC' : 'SSC · HSC Physics'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden md:block truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Right Header Controls: language + theme stay visible; the rest lives in Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Theme: full toggle on tablet/desktop, single icon button on phones */}
            <ThemeToggle className="hidden sm:flex" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t.themeLight : t.themeDark}
              title={isDark ? t.themeLight : t.themeDark}
              className="ps-focus sm:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-700" />}
            </button>

            {/* Language Toggle (Bangla & English) */}
            <div role="group" aria-label="Language / ভাষা" className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
              <Languages className="w-3.5 h-3.5 text-cyan-400 mx-1.5 hidden md:block" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                lang="bn"
                className={`ps-focus px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  language === 'bn' ? 'ps-brand-grad text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="বাংলায় পরিবর্তন করুন"
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                lang="en"
                className={`ps-focus px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  language === 'en' ? 'ps-brand-grad text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to English"
              >
                EN
              </button>
            </div>

            {/* Settings: g value, recently used, Android install */}
            <SettingsMenu
              gravity={gravity}
              onGravityChange={setGravity}
              onOpenAndroid={() => setShowAndroidModal(true)}
            />
          </div>
        </div>

        {/* Navigation Tabs Bar (Desktop & Tablet) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar gap-1 border-t border-slate-900/60 py-1.5">
          {[
            { id: 'ai_solver', label: t.tabAiSolver, icon: Sparkles, badge: isBangla ? 'স্মার্ট' : 'Smart' },
            { id: 'motion', label: t.tabMotion, icon: Activity },
            { id: 'force', label: t.tabForce, icon: Sliders },
            { id: 'energy', label: t.tabEnergy, icon: Zap },
            { id: 'quiz', label: t.tabQuiz, icon: BrainCircuit, badge: isBangla ? 'টেস্ট' : 'Quiz' },
            { id: 'unit_converter', label: t.tabUnitConverter, icon: ArrowRightLeft, badge: isBangla ? 'টুল' : 'Tools' },
            { id: 'cheatsheet', label: t.tabCheatsheet, icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as TabType)}
                aria-current={isActive ? 'page' : undefined}
                className={`ps-focus flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition border cursor-pointer ${
                  isActive
                    ? 'ps-ring-brand text-cyan-300 shadow-md shadow-violet-500/10'
                    : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Horizontal Recently Used Quick Ribbon */}
        <RecentlyUsedRibbon />
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8">
        {activeTab === 'ai_solver' && (
          <AiProblemSolver 
            gravity={gravity} 
          />
        )}

        {activeTab === 'motion' && (
          <MotionSolver 
            gravity={gravity} 
            activeSubtopic={motionSubtopic}
            onSubtopicChange={(sub) => {
              setMotionSubtopic(sub);
              logToolAccess(sub === 'projectile' ? 'motion_projectile' : 'motion_1d');
            }}
          />
        )}

        {activeTab === 'force' && (
          <ForceSolver 
            gravity={gravity} 
            activeMode={forceMode}
            onModeChange={(mode) => {
              setForceMode(mode);
              logToolAccess(mode === 'inclined_plane' ? 'force_incline' : 'force_flat');
            }}
          />
        )}

        {activeTab === 'energy' && (
          <WorkEnergySolver 
            gravity={gravity} 
            activeTopic={energyTopic}
            onTopicChange={(topic) => {
              setEnergyTopic(topic);
              logToolAccess(topic === 'work' ? 'energy_work' : topic === 'power' ? 'energy_power' : 'energy_conservation');
            }}
          />
        )}

        {activeTab === 'quiz' && (
          <PhysicsQuiz 
            gravity={gravity} 
          />
        )}

        {activeTab === 'unit_converter' && (
          <UnitConverter 
            initialCategory={unitCategory}
            onCategoryChange={(cat) => {
              setUnitCategory(cat);
              logToolAccess('unit_' + cat);
            }}
          />
        )}

        {activeTab === 'cheatsheet' && (
          <FormulaCheatSheet 
            activeTopic={cheatsheetTopic}
            onTopicChange={(topic) => {
              setCheatsheetTopic(topic);
              if (topic === 'Motion') logToolAccess('cheatsheet_motion');
              else if (topic === 'Force') logToolAccess('cheatsheet_force');
              else if (topic === 'Work & Energy') logToolAccess('cheatsheet_energy');
              else if (topic === 'Power') logToolAccess('cheatsheet_power');
            }}
          />
        )}
      </main>

      {/* Slide-over Recently Used Sidebar Drawer (Holds up to 20 accessed tools) */}
      <RecentlyUsedSidebar />

      {/* Mobile / Android Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-800 backdrop-blur-xl flex md:hidden items-center justify-around gap-0.5 px-1 py-2 safe-area-pb">
        {[
          { id: 'ai_solver', label: isBangla ? 'সমাধান' : 'Solver', icon: Sparkles },
          { id: 'motion', label: isBangla ? 'গতি' : 'Motion', icon: Activity },
          { id: 'force', label: isBangla ? 'বল' : 'Force', icon: Sliders },
          { id: 'energy', label: isBangla ? 'শক্তি' : 'Energy', icon: Zap },
          { id: 'quiz', label: isBangla ? 'কুইজ' : 'Quiz', icon: BrainCircuit },
          { id: 'cheatsheet', label: isBangla ? 'সূত্র' : 'Formulas', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as TabType)}
              aria-current={isActive ? 'page' : undefined}
              className={`ps-focus flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 flex-1 min-h-[44px] cursor-pointer ${
                isActive ? 'text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400 stroke-[2.5]' : 'text-slate-500'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Android Version & Installation Modal */}
      <AndroidModal isOpen={showAndroidModal} onClose={() => setShowAndroidModal(false)} />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6 pb-24 md:pb-6 mt-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-3 text-center lg:text-left">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <GraduationCap className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span className="text-slate-400 font-medium">PhysiStep</span>
            <span aria-hidden="true">•</span>
            <span>{isBangla ? 'SSC ও HSC পদার্থবিজ্ঞানের জন্য' : 'Built for SSC & HSC Physics'}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px]">
            <span>{isBangla ? 'গতিবিদ্যা' : 'Kinematics'}</span>
            <span aria-hidden="true">•</span>
            <span>{isBangla ? 'বল (F=ma)' : 'Dynamics (F=ma)'}</span>
            <span aria-hidden="true">•</span>
            <span>{isBangla ? 'কাজ ও শক্তি' : 'Work & Energy'}</span>
            <span aria-hidden="true">•</span>
            <span>{isBangla ? 'একক রূপান্তর' : 'Unit Converter'}</span>
            <span aria-hidden="true">•</span>
            <button type="button" onClick={downloadLogFile} className="ps-focus underline hover:text-slate-300 cursor-pointer">
              {isBangla ? 'লগ ডাউনলোড' : 'Download log'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <RecentToolsProvider>
          <AppContent />
        </RecentToolsProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
