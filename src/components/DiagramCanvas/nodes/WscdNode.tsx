import { Handle, Position } from '@xyflow/react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

export function WscdNode({ data }: { data: Record<string, unknown> }) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol } = useAppStore();
  const isSelected = selectedNodeId === node.id;
  const override = node.protocols?.[protocol];

  return (
    <div
      className={`relative rounded-xl border-2 cursor-pointer transition-all duration-150 ${
        isSelected ? 'border-yellow-400 shadow-[0_0_0_3px_rgba(234,179,8,0.3)]' : 'border-amber-700/70 hover:border-amber-500'
      }`}
      style={{ width: 155, background: '#1c1a0e' }}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500" />
      <Handle type="target" position={Position.Left} className="!bg-gray-500" />

      {/* Chip visual */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          {/* Chip icon */}
          <div className="w-10 h-10 rounded-lg border-2 border-amber-600/70 bg-amber-900/30 flex items-center justify-center relative flex-shrink-0">
            <span className="text-lg">🔐</span>
            {/* Chip pins */}
            <div className="absolute -left-1 top-2 w-1 h-1.5 bg-amber-600 rounded-sm" />
            <div className="absolute -left-1 bottom-2 w-1 h-1.5 bg-amber-600 rounded-sm" />
            <div className="absolute -right-1 top-2 w-1 h-1.5 bg-amber-600 rounded-sm" />
            <div className="absolute -right-1 bottom-2 w-1 h-1.5 bg-amber-600 rounded-sm" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wide">
              {override?.label ?? node.label}
            </div>
            <div className="text-[8px] text-amber-600/80">{override?.sublabel ?? node.sublabel}</div>
          </div>
        </div>

        {/* Keys inside chip */}
        <div className="bg-amber-950/50 border border-amber-800/40 rounded-lg p-2 space-y-1">
          <div className="text-[8px] text-amber-500/70 uppercase tracking-wider">Sealed inside</div>
          <div className="flex items-center gap-1.5 text-[9px] text-amber-300">
            <span>🔒</span><span className="font-mono">device_key</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] text-amber-400/50">
            <span>⛔</span><span>never exported</span>
          </div>
        </div>
      </div>

      <div className="mx-3 mb-2 text-center text-[8px] text-amber-600/60 italic">
        Keys never leave this chip
      </div>
    </div>
  );
}
