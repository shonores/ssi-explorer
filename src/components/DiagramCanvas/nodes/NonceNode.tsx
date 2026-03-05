import { Handle, Position } from '@xyflow/react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

export function NonceNode({ data }: { data: Record<string, unknown> }) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol } = useAppStore();
  const isSelected = selectedNodeId === node.id;
  const override = node.protocols?.[protocol];

  return (
    <div
      className={`relative cursor-pointer transition-all duration-150 ${
        isSelected ? 'drop-shadow-[0_0_6px_rgba(234,179,8,0.8)]' : ''
      }`}
      style={{ width: 130 }}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500" />
      <Handle type="target" position={Position.Left} className="!bg-gray-500" />

      {/* Coin visual */}
      <div
        className={`rounded-full border-2 mx-auto flex flex-col items-center justify-center ${
          isSelected ? 'border-yellow-400' : 'border-cyan-600 hover:border-cyan-400'
        }`}
        style={{ width: 110, height: 110, background: 'radial-gradient(circle at 35% 35%, #164e63, #0c1e27)' }}
      >
        <div className="text-2xl mb-0.5">🎲</div>
        <div className="text-[9px] font-bold text-cyan-300 uppercase tracking-widest">
          {override?.label ?? node.label}
        </div>
        <div className="mt-1 font-mono text-[8px] text-cyan-400/70 px-2 text-center">
          {override?.sublabel ?? node.sublabel ?? 'Random token'}
        </div>
        <div className="mt-1 px-2 py-0.5 bg-cyan-900/40 rounded text-[7px] text-cyan-500 font-mono">
          a9f2…1b3c
        </div>
      </div>

      <div className="mt-1 text-center text-[8px] text-cyan-600/70 italic">
        one-time · prevents replay
      </div>
    </div>
  );
}
