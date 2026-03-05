import { ReactFlowProvider } from '@xyflow/react';
import { HeaderBar } from './components/HeaderBar/HeaderBar';
import { DiagramCanvas } from './components/DiagramCanvas/DiagramCanvas';
import { FlowTimeline } from './components/FlowTimeline/FlowTimeline';
import { LegendOverlay, HelpOverlay, Toast } from './components/Overlays';
import { useAppStore } from './store/useAppStore';

export default function App() {
  const { darkMode } = useAppStore();

  return (
    <div
      className={`flex flex-col overflow-hidden relative ${darkMode ? 'bg-gray-950 text-white' : 'bg-gray-100 text-gray-900'}`}
      style={{ height: '100dvh' }}
    >
      <HeaderBar />

      <div className="flex-1 relative overflow-hidden min-h-0">
        <ReactFlowProvider>
          <DiagramCanvas />
        </ReactFlowProvider>
        <LegendOverlay />
      </div>

      <FlowTimeline />

      <HelpOverlay />
      <Toast />
    </div>
  );
}
