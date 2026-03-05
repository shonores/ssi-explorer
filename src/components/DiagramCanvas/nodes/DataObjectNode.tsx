import { Handle, Position, type NodeProps } from '@xyflow/react';
import { CreditCard, Key, Lock, Cpu, Hash, GitCommitVertical } from 'lucide-react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

const ICONS: Record<string, React.FC<{ size?: number; className?: string }>> = {
  CreditCard, Key, Lock, Cpu, Hash, GitCommitVertical,
};

export function DataObjectNode({ data, id }: NodeProps) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol, selectNode } = useAppStore();
  const isSelected = selectedNodeId === id;

  const override = node.protocols?.[protocol];
  const label = override?.label ?? node.label;
  const sublabel = override?.sublabel ?? node.sublabel;

  const Icon = ICONS[node.icon] ?? CreditCard;

  return (
    <div
      className={`
        relative rounded-md border border-gray-500 bg-gray-700/60 px-2.5 py-1.5
        min-w-[80px] cursor-pointer transition-all duration-200 select-none
        ${isSelected ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-transparent' : 'hover:border-gray-300'}
      `}
      style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }}
      onClick={() => selectNode(id)}
    >
      <Handle type="target" position={Position.Left} className="!bg-gray-500 !w-1.5 !h-1.5 !border-gray-300" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500 !w-1.5 !h-1.5 !border-gray-300" />
      <Handle type="target" position={Position.Top} className="!bg-gray-500 !w-1.5 !h-1.5 !border-gray-300" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500 !w-1.5 !h-1.5 !border-gray-300" />

      <div className="flex items-center gap-1.5">
        <Icon size={12} className="text-gray-300" />
        <span className="text-[11px] font-medium text-gray-200">{label}</span>
      </div>
      {sublabel && (
        <div className="text-[9px] text-gray-400 leading-tight mt-0.5">{sublabel}</div>
      )}
    </div>
  );
}
