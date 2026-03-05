import { useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ssiFlows } from '../../data/flows/flows';
import type { FlowType, LifecyclePhase } from '../../types';

const PHASES: { id: LifecyclePhase; label: string; short: string; color: string; dot: string; stepRange: [number, number] }[] = [
  { id: 'setup',        label: 'PKI Setup',    short: 'PKI',     color: 'text-purple-400', dot: 'bg-purple-500',  stepRange: [1, 4] },
  { id: 'wallet',       label: 'Wallet Setup', short: 'Wallet',  color: 'text-cyan-400',   dot: 'bg-cyan-500',    stepRange: [5, 7] },
  { id: 'issuance',     label: 'Issuance',     short: 'Issue',   color: 'text-blue-400',   dot: 'bg-blue-500',    stepRange: [8, 12] },
  { id: 'presentation', label: 'Presentation', short: 'Present', color: 'text-orange-400', dot: 'bg-orange-500',  stepRange: [13, 19] },
  { id: 'verification', label: 'Verify',       short: 'Verify',  color: 'text-green-400',  dot: 'bg-green-500',   stepRange: [20, 26] },
];

function dotColor(stepIndex: number): string {
  const n = stepIndex + 1;
  const p = PHASES.find(p => n >= p.stepRange[0] && n <= p.stepRange[1]);
  return p?.dot ?? 'bg-gray-600';
}

const FLOW_BUTTONS: { id: FlowType; label: string; short: string; activeColor: string }[] = [
  { id: 'issuance',     label: 'Issuance',     short: 'Issue',   activeColor: 'text-blue-400 border-blue-700 bg-blue-900/30' },
  { id: 'presentation', label: 'Presentation', short: 'Present', activeColor: 'text-orange-400 border-orange-700 bg-orange-900/30' },
  { id: 'verification', label: 'Verification', short: 'Verify',  activeColor: 'text-purple-400 border-purple-700 bg-purple-900/30' },
];

export function FlowTimeline() {
  const { activeFlow, setActiveFlow, activeStep, setActiveStep, isPlaying, togglePlay } = useAppStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isLifecycle = activeFlow === 'lifecycle';
  const currentFlow = ssiFlows.find(f => f.id === activeFlow);
  const totalSteps = currentFlow?.steps.length ?? 0;
  const currentStepData = currentFlow?.steps[activeStep];
  const currentPhase = isLifecycle && currentStepData?.phase
    ? PHASES.find(p => p.id === currentStepData.phase) ?? null
    : null;

  useEffect(() => {
    if (isPlaying && activeFlow) {
      intervalRef.current = setInterval(() => {
        setActiveStep(activeStep + 1 < totalSteps ? activeStep + 1 : 0);
      }, isLifecycle ? 4000 : 2500);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, activeStep, activeFlow, totalSteps, isLifecycle]);

  const prev = () => setActiveStep(Math.max(0, activeStep - 1));
  const next = () => setActiveStep(Math.min(totalSteps - 1, activeStep + 1));

  return (
    <div className="bg-gray-900 border-t border-gray-700 flex-shrink-0">

      {/* ── Tab row (horizontally scrollable on mobile) ─── */}
      <div className="flex items-center gap-1 px-2 sm:px-4 py-1.5 sm:py-2 border-b border-gray-800 overflow-x-auto no-scrollbar">
        <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-wider flex-shrink-0 mr-0.5">
          Flow
        </span>

        {FLOW_BUTTONS.map(f => (
          <button
            key={f.id}
            onClick={() => setActiveFlow(activeFlow === f.id ? null : f.id)}
            className={`flex-shrink-0 px-2 sm:px-3 py-1 rounded border text-[10px] sm:text-xs font-medium transition-all ${
              activeFlow === f.id
                ? f.activeColor
                : 'border-gray-700 text-gray-400 active:bg-gray-800'
            }`}
          >
            <span className="sm:hidden">{f.short}</span>
            <span className="hidden sm:inline">{f.label}</span>
          </button>
        ))}

        <div className="w-px h-4 bg-gray-700 flex-shrink-0 mx-0.5" />

        {/* Lifecycle Guide */}
        <button
          onClick={() => setActiveFlow(activeFlow === 'lifecycle' ? null : 'lifecycle')}
          className={`flex-shrink-0 flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded border text-[10px] sm:text-xs font-medium transition-all ${
            activeFlow === 'lifecycle'
              ? 'text-yellow-300 border-yellow-600 bg-yellow-900/30'
              : 'border-gray-700 text-gray-400 active:bg-gray-800'
          }`}
        >
          <BookOpen size={10} />
          <span className="sm:hidden">Guide</span>
          <span className="hidden sm:inline">Lifecycle Guide</span>
        </button>

        {activeFlow && (
          <button
            onClick={() => setActiveFlow(null)}
            className="flex-shrink-0 ml-auto text-[10px] text-gray-500 active:text-gray-300 px-1"
          >
            ✕
          </button>
        )}
      </div>

      {/* ── Step controls ─── */}
      {activeFlow && currentFlow && (
        <div className="px-2 sm:px-4 py-2 sm:py-2.5">

          {/* Lifecycle phase header */}
          {isLifecycle && currentPhase && (
            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${currentPhase.color}`}>
                {currentPhase.label}
              </span>
              {currentStepData?.protocolLabel && (
                <span className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-[9px] sm:text-[10px] text-gray-300 font-mono">
                  {currentStepData.protocolLabel}
                </span>
              )}
              {/* Phase strip (desktop) */}
              <div className="ml-auto hidden sm:flex items-center gap-0.5">
                {PHASES.map(p => (
                  <div
                    key={p.id}
                    title={p.label}
                    className={`rounded-sm transition-all ${
                      p.id === currentPhase.id ? `${p.dot} w-6 h-1.5` : 'bg-gray-700 w-2.5 h-1.5'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Controls row */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play/Pause — larger tap target on mobile */}
            <button
              onClick={togglePlay}
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-gray-700 active:bg-gray-600 flex items-center justify-center text-white flex-shrink-0"
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            </button>

            {/* Prev — larger tap target */}
            <button onClick={prev} disabled={activeStep === 0}
              className="w-8 h-8 sm:w-auto sm:h-auto flex items-center justify-center text-gray-400 active:text-white disabled:opacity-30">
              <ChevronLeft size={18} />
            </button>

            {/* Step dots */}
            <div className="flex gap-1 flex-1 overflow-hidden min-w-0">
              {currentFlow.steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveStep(i)}
                  title={`Step ${i + 1}: ${currentFlow.steps[i].title}`}
                  className={`h-1.5 rounded-full transition-all duration-200 flex-shrink-0 ${
                    i === activeStep
                      ? `${isLifecycle ? dotColor(i) : 'bg-yellow-400'} flex-[3]`
                      : i < activeStep
                        ? `${isLifecycle ? dotColor(i) : 'bg-gray-500'} opacity-50 w-2`
                        : 'bg-gray-700 w-2'
                  }`}
                />
              ))}
            </div>

            {/* Next */}
            <button onClick={next} disabled={activeStep === totalSteps - 1}
              className="w-8 h-8 sm:w-auto sm:h-auto flex items-center justify-center text-gray-400 active:text-white disabled:opacity-30">
              <ChevronRight size={18} />
            </button>

            <span className="text-[10px] text-gray-500 w-12 text-right flex-shrink-0">
              {activeStep + 1}/{totalSteps}
            </span>
          </div>

          {/* Step description */}
          {currentStepData && (
            <div className="mt-1.5">
              <div className="text-[11px] sm:text-xs font-semibold text-white leading-snug">
                Step {currentStepData.stepNumber}: {currentStepData.title}
              </div>
              <p className="text-[10px] sm:text-xs text-gray-400 leading-relaxed line-clamp-2 mt-0.5">
                {currentStepData.description}
              </p>
              {currentStepData.cryptoOperation && (
                <div className="mt-0.5 text-[9px] sm:text-[10px] text-green-400 font-mono truncate">
                  🔐 {currentStepData.cryptoOperation.split('\n')[0].split('  |')[0]}
                </div>
              )}
            </div>
          )}

          {/* Lifecycle phase jump buttons — scrollable on mobile */}
          {isLifecycle && (
            <div className="mt-1.5 flex gap-1 overflow-x-auto no-scrollbar">
              {PHASES.map(p => (
                <button
                  key={p.id}
                  onClick={() => setActiveStep(p.stepRange[0] - 1)}
                  className={`flex-shrink-0 px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                    currentPhase?.id === p.id
                      ? `${p.color} bg-gray-800`
                      : 'text-gray-600 active:text-gray-400'
                  }`}
                >
                  {/* Short on mobile */}
                  <span className="sm:hidden">{p.short}</span>
                  <span className="hidden sm:inline">{p.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
