import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Building2, Smartphone, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData } from '../../../types';

const ICONS: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Building2, Smartphone, ShieldCheck,
};

const CATEGORY_COLORS: Record<string, string> = {
  issuer: 'border-blue-500 bg-blue-500/10',
  holder: 'border-green-500 bg-green-500/10',
  verifier: 'border-orange-500 bg-orange-500/10',
};

const ICON_COLORS: Record<string, string> = {
  issuer: 'text-blue-400',
  holder: 'text-green-400',
  verifier: 'text-orange-400',
};

export function ActorNode({ data, id }: NodeProps) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol, activeFlow, selectNode } = useAppStore();
  const isSelected = selectedNodeId === id;

  const override = node.protocols?.[protocol];
  const label = override?.label ?? node.label;
  const sublabel = override?.sublabel ?? node.sublabel;

  const Icon = ICONS[node.icon] ?? Building2;
  const colorClass = CATEGORY_COLORS[node.category] ?? 'border-gray-500 bg-gray-500/10';
  const iconColor = ICON_COLORS[node.category] ?? 'text-gray-400';

  const isActive = isSelected;

  return (
    <div
      className={`
        relative rounded-xl border-2 px-4 py-3 min-w-[160px] cursor-pointer
        transition-all duration-200 select-none
        ${colorClass}
        ${isActive ? 'ring-2 ring-yellow-400 ring-offset-2 ring-offset-transparent node-active shadow-lg shadow-yellow-400/20' : 'hover:brightness-110'}
        ${!activeFlow ? 'opacity-100' : ''}
      `}
      style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
      onClick={() => selectNode(id)}
    >
      <Handle type="target" position={Position.Left} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="source" position={Position.Right} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="target" position={Position.Top} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-600 !w-2 !h-2 !border-gray-400" />

      <div className="flex items-center gap-2 mb-1">
        <Icon size={18} className={iconColor} />
        <span className="font-semibold text-sm text-white">{label}</span>
      </div>
      {sublabel && (
        <div className="text-xs text-gray-400 leading-tight">{sublabel}</div>
      )}
    </div>
  );
}
