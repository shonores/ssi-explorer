import { useEffect, useState } from 'react';
import { useNodes, useStore, useViewport } from '@xyflow/react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ssiNodes } from '../../data/nodes/nodes';
import { ssiEdges } from '../../data/edges/edges';
import { threats, mechanisms } from '../../data/content';
import { ssiFlows } from '../../data/flows/flows';
import type { ProtocolId } from '../../types';

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    const h = () => setMobile(window.innerWidth < 640);
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);
  return mobile;
}

const PROTOCOL_LABELS: Record<ProtocolId, string> = {
  generic: 'Generic SSI',
  mdoc: 'mDoc / ISO 18013-5',
  eudi: 'EUDI Wallet',
  apple: 'Apple Wallet',
  sdjwt: 'SD-JWT VC',
  w3cvc: 'W3C VC 2.0',
};

const PHASE_COLORS: Record<string, string> = {
  setup: 'text-purple-400 bg-purple-900/30 border-purple-700/50',
  wallet: 'text-cyan-400 bg-cyan-900/30 border-cyan-700/50',
  issuance: 'text-blue-400 bg-blue-900/30 border-blue-700/50',
  presentation: 'text-orange-400 bg-orange-900/30 border-orange-700/50',
  verification: 'text-green-400 bg-green-900/30 border-green-700/50',
};

const PHASE_LABELS: Record<string, string> = {
  setup: 'PKI Setup',
  wallet: 'Wallet Setup',
  issuance: 'Issuance',
  presentation: 'Presentation',
  verification: 'Verification',
};

// ─── Position computation ──────────────────────────────────────────────────────
// This component MUST be rendered inside a ReactFlowProvider.
// It uses useNodes() + useViewport() to anchor the callout near the clicked element.

function useNodeScreenPosition(nodeId: string | null): { x: number; y: number; w: number; h: number } | null {
  const rfNodes = useNodes();
  const { x: vpX, y: vpY, zoom } = useViewport();

  if (!nodeId) return null;
  const node = rfNodes.find(n => n.id === nodeId);
  if (!node) return null;

  const w = (node.measured?.width ?? 180) * zoom;
  const h = (node.measured?.height ?? 100) * zoom;
  const x = node.position.x * zoom + vpX;
  const y = node.position.y * zoom + vpY;
  return { x, y, w, h };
}

// ─── Main component ────────────────────────────────────────────────────────────

export function FloatingCallout() {
  const isMobile = useIsMobile();
  const { selectedNodeId, selectedEdgeId, protocol, selectNode, selectEdge, activeFlow, activeStep } = useAppStore();

  // Lifecycle mode: show step callout
  const isLifecycle = activeFlow === 'lifecycle';
  const lifecycleFlow = isLifecycle ? ssiFlows.find(f => f.id === 'lifecycle') : null;
  const lifecycleStep = lifecycleFlow?.steps[activeStep];
  const lifecycleCalloutNodeId = lifecycleStep?.calloutNodeId ?? null;

  // Determine which node to anchor to
  const anchorNodeId = isLifecycle
    ? lifecycleCalloutNodeId
    : selectedNodeId;

  const pos = useNodeScreenPosition(anchorNodeId);
  const canvasH = useStore(s => s.height);

  // For edge clicks, fall back to a simple fixed offset (no node position)
  const selectedNode = selectedNodeId ? ssiNodes.find(n => n.id === selectedNodeId) ?? null : null;
  const selectedEdge = selectedEdgeId ? ssiEdges.find(e => e.id === selectedEdgeId) ?? null : null;

  const hasContent = isLifecycle ? !!lifecycleStep : (!!selectedNode || !!selectedEdge);
  if (!hasContent) return null;

  // ─── Positioning: right of node by default, flip left if near right edge ───
  const CALLOUT_W = 272;
  const MARGIN = 10;

  let left: number;
  let top: number;
  const canvasW = window.innerWidth;

  if (pos) {
    const rightX = pos.x + pos.w + MARGIN;
    if (rightX + CALLOUT_W < canvasW - 20) {
      left = rightX;
    } else {
      left = Math.max(8, pos.x - CALLOUT_W - MARGIN);
    }
    top = Math.max(8, pos.y);
  } else {
    left = canvasW - CALLOUT_W - 16;
    top = 12;
  }

  // Next to a node lower down, rest on the canvas bottom so the text is not cut off
  const vertical = top > canvasH * 0.3
    ? { bottom: 8, maxHeight: canvasH - 16 }
    : { top, maxHeight: canvasH - top - 8 };

  function dismiss() {
    selectNode(null);
    selectEdge(null);
  }

  // ─── Shared content wrapper classes ───────────────────────────────────────
  const mobileClass = 'fixed bottom-0 left-0 right-0 z-20 rounded-t-2xl border-t border-gray-700 shadow-2xl slide-up max-h-[55vh] overflow-y-auto';
  const desktopClass = 'absolute z-20 rounded-xl border shadow-2xl overflow-hidden';

  // ─── Lifecycle step callout ────────────────────────────────────────────────
  if (isLifecycle && lifecycleStep) {
    const phaseColor = PHASE_COLORS[lifecycleStep.phase ?? ''] ?? 'text-gray-400 bg-gray-800 border-gray-700';
    const phaseLabel = PHASE_LABELS[lifecycleStep.phase ?? ''] ?? '';

    return (
      <div
        className={isMobile ? mobileClass : desktopClass}
        style={isMobile ? {
          background: '#111827',
          borderColor: '#374151',
        } : {
          width: CALLOUT_W,
          left,
          ...vertical,
          background: '#111827',
          borderColor: '#374151',
          overflowY: 'auto',
        }}
      >
        {/* Phase + protocol badges */}
        <div className="px-3 pt-2.5 pb-1 flex items-center gap-1.5 flex-wrap border-b border-gray-800">
          {phaseLabel && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${phaseColor}`}>
              {phaseLabel}
            </span>
          )}
          {lifecycleStep.protocolLabel && (
            <span className="px-2 py-0.5 bg-gray-700/60 border border-gray-600 rounded-full text-[10px] text-gray-300 font-mono">
              {lifecycleStep.protocolLabel}
            </span>
          )}
        </div>

        <div className="px-3 py-2.5 space-y-2.5">
          {/* Title */}
          <div className="text-xs font-bold text-white leading-snug">
            Step {lifecycleStep.stepNumber}/26 · {lifecycleStep.title}
          </div>

          {/* Description */}
          <p className="text-[11px] text-gray-300 leading-relaxed">
            {lifecycleStep.description}
          </p>

          {/* Crypto operation */}
          {lifecycleStep.cryptoOperation && (
            <div className="px-2 py-1.5 bg-green-950/40 border border-green-900/40 rounded-lg">
              <div className="text-[9px] text-green-500 font-semibold uppercase tracking-wider mb-0.5">Crypto Op</div>
              <code className="text-[10px] text-green-300 font-mono leading-snug whitespace-pre-wrap">
                {lifecycleStep.cryptoOperation}
              </code>
            </div>
          )}

          {/* Security property */}
          {lifecycleStep.securityProperty && (
            <div className="flex items-start gap-1.5 text-[10px] text-gray-400">
              <span className="text-yellow-400 flex-shrink-0 mt-0.5">🛡</span>
              <span>{lifecycleStep.securityProperty}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Node / Edge click callout ─────────────────────────────────────────────
  return (
    <div
      className={isMobile ? mobileClass : `${desktopClass} border-gray-600`}
      style={isMobile ? {
        background: '#111827',
      } : {
        width: CALLOUT_W,
        left,
        ...vertical,
        background: '#111827',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-700">
        <span className="text-xs font-semibold text-white truncate">
          {selectedNode ? selectedNode.label : selectedEdge?.label}
        </span>
        <button onClick={dismiss} className="text-gray-500 hover:text-white ml-2 flex-shrink-0">
          <X size={13} />
        </button>
      </div>

      <div className="px-3 py-3 space-y-3 text-xs">
        {selectedNode && (() => {
          const relatedThreats = threats.filter(t => selectedNode.detail.threats.some(r => r.id === t.id));
          const relatedMechanisms = mechanisms.filter(m => selectedNode.detail.mechanisms.some(r => r.id === m.id));
          const protocolRole = selectedNode.detail.protocolRole[protocol];

          return (
            <>
              <p className="text-gray-300 leading-relaxed">{selectedNode.detail.overview}</p>
              <div className="px-2 py-1.5 bg-blue-900/30 border border-blue-800/40 rounded-lg text-blue-300">
                <span className="font-semibold">💡 </span>{selectedNode.detail.analogy}
              </div>
              {protocolRole && (
                <div className="px-2 py-1.5 bg-gray-800 rounded-lg text-gray-400">
                  <span className="text-gray-300 font-medium">{PROTOCOL_LABELS[protocol]}: </span>
                  {protocolRole}
                </div>
              )}
              {relatedThreats.length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Threats</div>
                  <div className="flex flex-wrap gap-1">
                    {relatedThreats.map(t => (
                      <span key={t.id} className="px-2 py-0.5 bg-red-950/50 border border-red-900/50 rounded-full text-red-400 text-[10px]">
                        ⚠ {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {relatedMechanisms.length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Mechanisms</div>
                  <div className="flex flex-wrap gap-1">
                    {relatedMechanisms.map(m => (
                      <span key={m.id} className="px-2 py-0.5 bg-green-950/40 border border-green-900/40 rounded-full text-green-400 text-[10px]">
                        ✓ {m.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {selectedEdge && (
          <>
            <div className="text-gray-400">
              <span className="text-gray-200 font-medium">{selectedEdge.detail.flowName}</span>
              {' · '}{selectedEdge.detail.direction}
            </div>
            <p className="text-gray-300 leading-relaxed">{selectedEdge.detail.description}</p>
            <div>
              <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Steps</div>
              <ol className="space-y-1">
                {selectedEdge.detail.steps.map((step, i) => (
                  <li key={i} className="flex gap-2 text-gray-400">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full bg-gray-700 text-gray-300 flex items-center justify-center text-[9px] font-bold mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            {selectedEdge.detail.security.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {selectedEdge.detail.security.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 bg-green-950/40 border border-green-900/40 rounded-full text-green-400 text-[10px]">
                    ✓ {s}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
