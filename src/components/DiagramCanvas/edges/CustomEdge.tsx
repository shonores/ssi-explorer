import { BaseEdge, EdgeLabelRenderer, getBezierPath, type EdgeProps } from '@xyflow/react';
import { useAppStore } from '../../../store/useAppStore';
import type { EdgeKind } from '../../../types';

const EDGE_COLORS: Record<EdgeKind, string> = {
  issuance: '#3B82F6',
  presentation: '#F97316',
  trust: '#A855F7',
  revocation: '#EF4444',
  key: '#22C55E',
  transport: '#94A3B8',
  verifierAuth: '#F97316',
};

const EDGE_STYLES: Record<EdgeKind, { dash?: string; width: number }> = {
  issuance: { width: 3 },
  presentation: { width: 3 },
  trust: { dash: '8 4', width: 2 },
  revocation: { dash: '6 3', width: 2 },
  key: { dash: '3 3', width: 2 },
  transport: { width: 1.5 },
  verifierAuth: { dash: '4 4', width: 2 },
};

export function CustomEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data,
  markerEnd,
}: EdgeProps) {
  const edgeData = data as { kind: EdgeKind; label: string; protocol: string; protocols?: Record<string, { label?: string }> };
  const { selectedEdgeId, selectEdge, protocol } = useAppStore();
  const isSelected = selectedEdgeId === id;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition,
  });

  const kind: EdgeKind = edgeData?.kind ?? 'transport';
  const color = EDGE_COLORS[kind];
  const style = EDGE_STYLES[kind];

  const displayLabel = edgeData?.protocols?.[protocol]?.label ?? edgeData?.label ?? '';

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: isSelected ? '#FACC15' : color,
          strokeWidth: isSelected ? style.width + 1 : style.width,
          strokeDasharray: style.dash,
          opacity: 0.85,
          cursor: 'pointer',
        }}
        className={kind === 'issuance' || kind === 'presentation' ? 'animated-edge' : ''}
        interactionWidth={12}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="cursor-pointer"
          onClick={() => selectEdge(id)}
        >
          <span
            className={`
              text-[10px] px-1.5 py-0.5 rounded
              ${isSelected ? 'bg-yellow-400 text-black font-semibold' : 'bg-gray-800/90 text-gray-300 border border-gray-600'}
            `}
          >
            {displayLabel}
          </span>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
