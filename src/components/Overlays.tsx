import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

// ─── Legend ───────────────────────────────────────────────────────────────────

export function LegendOverlay() {
  const { legendOpen, toggleLegend } = useAppStore();
  if (!legendOpen) return null;

  return (
    <div className="absolute top-16 left-4 z-30 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-4 w-72">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-white text-sm">Diagram Legend</span>
        <button onClick={toggleLegend} className="text-gray-400 hover:text-white"><X size={14} /></button>
      </div>

      <div className="space-y-3">
        <LegendSection title="Actor Nodes">
          <LegendItem color="#3B82F6" label="Issuer — credential-issuing authority" />
          <LegendItem color="#22C55E" label="Holder/Wallet — user's device & wallet" />
          <LegendItem color="#F97316" label="Verifier — relying party" />
        </LegendSection>

        <LegendSection title="Infrastructure Nodes">
          <LegendItem color="#A855F7" label="Trust Framework — trust anchors" />
          <LegendItem color="#EF4444" label="Revocation Service" />
          <LegendItem color="#14B8A6" label="Mediation Layer — transport" />
        </LegendSection>

        <LegendSection title="Data/Object Nodes">
          <LegendItem color="#64748B" label="Credential, Keys, Nonce, WSCD" />
        </LegendSection>

        <LegendSection title="Edge Types">
          <LegendEdge color="#3B82F6" dash={false} label="Issuance flow" />
          <LegendEdge color="#F97316" dash={false} label="Presentation flow" />
          <LegendEdge color="#A855F7" dash={true} label="Trust validation" />
          <LegendEdge color="#EF4444" dash={true} label="Revocation check" />
          <LegendEdge color="#22C55E" dot={true} label="Key operation" />
        </LegendSection>
      </div>
    </div>
  );
}

function LegendSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1.5">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-300">
      <div className="w-3 h-3 rounded-sm border-2 flex-shrink-0" style={{ borderColor: color, background: `${color}20` }} />
      <span>{label}</span>
    </div>
  );
}

function LegendEdge({ color, dash, dot, label }: { color: string; dash?: boolean; dot?: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-300">
      <svg width="24" height="6" className="flex-shrink-0">
        <line
          x1="0" y1="3" x2="24" y2="3"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={dot ? '2 2' : dash ? '6 3' : undefined}
        />
      </svg>
      <span>{label}</span>
    </div>
  );
}

// ─── Help ─────────────────────────────────────────────────────────────────────

export function HelpOverlay() {
  const { helpOpen, toggleHelp } = useAppStore();
  if (!helpOpen) return null;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <span className="font-bold text-white">How to Use SSI Explorer</span>
          <button onClick={toggleHelp} className="text-gray-400 hover:text-white"><X size={16} /></button>
        </div>
        <div className="space-y-3 text-sm text-gray-300">
          {[
            ['Click a node', 'Open the Information Panel to learn about that component'],
            ['Click an edge', 'See details about the data flow or protocol'],
            ['Hover over elements', 'See a quick summary tooltip'],
            ['Drag nodes', 'Reposition any node on the canvas'],
            ['Scroll / pinch', 'Zoom in or out on the diagram'],
            ['Protocol selector', 'Switch between SSI profiles to see how the architecture changes'],
            ['Flow buttons', 'Step through Issuance, Presentation, or Verification flows'],
            ['Play button', 'Auto-advance through flow steps'],
          ].map(([action, desc]) => (
            <div key={action} className="flex gap-3">
              <span className="text-yellow-400 font-semibold flex-shrink-0 w-36">{action}</span>
              <span className="text-gray-400">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

export function Toast() {
  const { toast, clearToast } = useAppStore();

  useEffect(() => {
    if (toast) {
      const t = setTimeout(clearToast, 3000);
      return () => clearTimeout(t);
    }
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50 toast-enter">
      <div className="bg-gray-800 border border-gray-600 text-white text-sm px-4 py-2.5 rounded-lg shadow-xl">
        {toast}
      </div>
    </div>
  );
}
