import { Handle, Position } from '@xyflow/react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

const FIELDS = [
  { label: 'Name', disclosed: true },
  { label: 'Nationality', disclosed: true },
  { label: 'Date of Birth', disclosed: false },
  { label: 'Address', disclosed: false },
];

export function CredentialCardNode({ data }: { data: Record<string, unknown> }) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol } = useAppStore();
  const isSelected = selectedNodeId === node.id;
  const override = node.protocols?.[protocol];

  return (
    <div
      className={`relative rounded-xl border-2 cursor-pointer transition-all duration-150 ${
        isSelected ? 'border-yellow-400 shadow-[0_0_0_3px_rgba(234,179,8,0.3)]' : 'border-blue-700/60 hover:border-blue-500'
      }`}
      style={{ width: 170, background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)' }}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500" />
      <Handle type="target" position={Position.Left} className="!bg-gray-500" />

      {/* Card header strip */}
      <div className="px-3 pt-2 pb-1 flex items-center justify-between border-b border-blue-800/40">
        <div>
          <div className="text-[9px] font-bold text-blue-300 uppercase tracking-widest">
            {override?.label ?? node.label}
          </div>
          <div className="text-[8px] text-blue-400/70">{override?.sublabel ?? node.sublabel}</div>
        </div>
        <div className="text-lg">🪪</div>
      </div>

      {/* Selective disclosure fields */}
      <div className="px-2.5 py-2 space-y-1">
        <div className="text-[8px] text-gray-500 uppercase tracking-wider mb-1.5">Fields (tap to reveal)</div>
        {FIELDS.map((f) => (
          <div
            key={f.label}
            className={`flex items-center justify-between px-2 py-1 rounded text-[9px] ${
              f.disclosed
                ? 'bg-green-900/40 border border-green-800/50'
                : 'bg-gray-800/60 border border-gray-700/50'
            }`}
          >
            <span className={f.disclosed ? 'text-green-300' : 'text-gray-500'}>{f.label}</span>
            <span className={f.disclosed ? 'text-green-400' : 'text-gray-600'}>
              {f.disclosed ? '✓' : '—'}
            </span>
          </div>
        ))}
      </div>

      {/* Signature strip */}
      <div className="mx-2.5 mb-2 px-2 py-1 bg-blue-900/30 border border-blue-800/30 rounded text-[8px] text-blue-400 flex items-center gap-1.5">
        <span>✍️</span>
        <span className="font-mono">Issuer sig: ab3f…</span>
      </div>
    </div>
  );
}
