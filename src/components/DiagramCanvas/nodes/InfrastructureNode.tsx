import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Globe, XCircle, Radio, List, Link } from 'lucide-react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

const ICONS: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Globe, XCircle, Radio, List, Link,
};

const CATEGORY_COLORS: Record<string, string> = {
  trust: 'border-purple-500 bg-purple-500/10',
  revocation: 'border-red-500 bg-red-500/10',
  mediation: 'border-teal-500 bg-teal-500/10',
};

const ICON_COLORS: Record<string, string> = {
  trust: 'text-purple-400',
  revocation: 'text-red-400',
  mediation: 'text-teal-400',
};

export function InfrastructureNode({ data, id }: NodeProps) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol, selectNode } = useAppStore();
  const isSelected = selectedNodeId === id;

  const override = node.protocols?.[protocol];
  const label = override?.label ?? node.label;
  const sublabel = override?.sublabel ?? node.sublabel;

  const Icon = ICONS[node.icon] ?? Globe;
  const colorClass = CATEGORY_COLORS[node.category] ?? 'border-gray-500 bg-gray-500/10';
  const iconColor = ICON_COLORS[node.category] ?? 'text-gray-400';

  return (
    <div
      className={`
        relative rounded-lg border-2 px-3 py-2 min-w-[120px] cursor-pointer
        transition-all duration-200 select-none
        ${colorClass}
        ${isSelected ? 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-transparent node-active' : 'hover:brightness-110'}
      `}
      style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
      onClick={() => selectNode(id)}
    >
      <Handle type="target" position={Position.Left} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="source" position={Position.Right} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="target" position={Position.Top} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />

      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={14} className={iconColor} />
        <span className="font-medium text-xs text-white">{label}</span>
      </div>
      {sublabel && (
        <div className="text-[10px] text-gray-400 leading-tight">{sublabel}</div>
      )}
    </div>
  );
}
