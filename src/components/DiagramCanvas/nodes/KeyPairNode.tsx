import { Handle, Position } from '@xyflow/react';
import { useAppStore } from '../../../store/useAppStore';
import type { SSINodeData, NodeCategory } from '../../../types';

// ─── Colour palette by owner ───────────────────────────────────────────────────
const PALETTE: Record<string, {
  border: string; bg: string; headerBg: string;
  privBg: string; privBorder: string; privText: string; privSub: string;
  pubBg: string; pubBorder: string; pubText: string; pubSub: string;
  label: string; mathText: string;
}> = {
  issuerKey: {
    border: 'border-blue-600',          bg: '#0f1629',
    headerBg: 'bg-blue-900/30',         label: 'text-blue-300',
    privBg: 'bg-red-950/60',            privBorder: 'border-red-800/60',
    privText: 'text-red-400',           privSub: 'text-red-300/70',
    pubBg: 'bg-blue-950/60',            pubBorder: 'border-blue-700/60',
    pubText: 'text-blue-400',           pubSub: 'text-blue-300/70',
    mathText: 'text-blue-600/60',
  },
  holderKey: {
    border: 'border-green-700',         bg: '#0b1a0f',
    headerBg: 'bg-green-900/30',        label: 'text-green-300',
    privBg: 'bg-red-950/60',            privBorder: 'border-red-800/60',
    privText: 'text-red-400',           privSub: 'text-red-300/70',
    pubBg: 'bg-green-950/60',           pubBorder: 'border-green-800/60',
    pubText: 'text-green-400',          pubSub: 'text-green-300/70',
    mathText: 'text-green-600/60',
  },
  verifierKey: {
    border: 'border-orange-600',        bg: '#1a100a',
    headerBg: 'bg-orange-900/30',       label: 'text-orange-300',
    privBg: 'bg-red-950/60',            privBorder: 'border-red-800/60',
    privText: 'text-red-400',           privSub: 'text-red-300/70',
    pubBg: 'bg-orange-950/60',          pubBorder: 'border-orange-700/60',
    pubText: 'text-orange-400',         pubSub: 'text-orange-300/70',
    mathText: 'text-orange-600/60',
  },
};

// Private/public key role labels vary by owner
const KEY_LABELS: Record<string, { privAction: string; pubAction: string; privHex: string; pubHex: string }> = {
  issuerKey:  { privAction: 'Signs creds',    pubAction: 'In cert (DSC)',   privHex: 'priv: 3d2a…', pubHex: 'pub: 04:f3…' },
  holderKey:  { privAction: 'Signs sessions', pubAction: 'In credential',   privHex: 'priv: 7b4c…', pubHex: 'pub: 04:a1…' },
  verifierKey:{ privAction: 'Signs requests', pubAction: 'In reader cert',  privHex: 'priv: 9e1f…', pubHex: 'pub: 04:c8…' },
};

export function KeyPairNode({ data }: { data: Record<string, unknown> }) {
  const node = data as unknown as SSINodeData;
  const { selectedNodeId, protocol } = useAppStore();
  const isSelected = selectedNodeId === node.id;
  const override = node.protocols?.[protocol];

  const category = node.category as NodeCategory;
  const p = PALETTE[category] ?? PALETTE.issuerKey;
  const kl = KEY_LABELS[category] ?? KEY_LABELS.issuerKey;

  return (
    <div
      className={`relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all duration-150 ${
        isSelected
          ? 'border-yellow-400 shadow-[0_0_0_3px_rgba(234,179,8,0.3)]'
          : `${p.border} hover:brightness-110`
      }`}
      style={{ width: 195, background: p.bg }}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-500" />
      <Handle type="source" position={Position.Right} className="!bg-gray-500" />
      <Handle type="target" position={Position.Left} className="!bg-gray-500" />

      {/* Header */}
      <div className={`px-3 pt-2 pb-1.5 text-center ${p.headerBg}`}>
        <div className={`text-[10px] font-bold uppercase tracking-widest ${p.label}`}>
          {override?.label ?? node.label}
        </div>
        {(override?.sublabel ?? node.sublabel) && (
          <div className="text-[9px] text-gray-500 mt-0.5">{override?.sublabel ?? node.sublabel}</div>
        )}
      </div>

      {/* Split key visual */}
      <div className="flex mx-2 mt-2 mb-1.5 gap-1.5">
        {/* Private Key */}
        <div className={`flex-1 ${p.privBg} border ${p.privBorder} rounded-lg p-2 flex flex-col items-center gap-1`}>
          <div className="text-lg leading-none">🔒</div>
          <div className={`text-[9px] font-bold uppercase tracking-wide ${p.privText}`}>Private</div>
          <div className={`text-[8px] text-center ${p.privSub}`}>{kl.privAction}</div>
          <div className="mt-1 px-1 py-0.5 bg-black/30 rounded text-[8px] text-gray-500 font-mono">
            {kl.privHex}
          </div>
        </div>

        {/* Public Key */}
        <div className={`flex-1 ${p.pubBg} border ${p.pubBorder} rounded-lg p-2 flex flex-col items-center gap-1`}>
          <div className="text-lg leading-none">🔓</div>
          <div className={`text-[9px] font-bold uppercase tracking-wide ${p.pubText}`}>Public</div>
          <div className={`text-[8px] text-center ${p.pubSub}`}>{kl.pubAction}</div>
          <div className="mt-1 px-1 py-0.5 bg-black/30 rounded text-[8px] text-gray-500 font-mono">
            {kl.pubHex}
          </div>
        </div>
      </div>

      {/* Math hint */}
      <div className={`mx-2 mb-2 text-center text-[8px] italic ${p.mathText}`}>
        sign(priv, data) → verify(pub, sig)
      </div>
    </div>
  );
}
