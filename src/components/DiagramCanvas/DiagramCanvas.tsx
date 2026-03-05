import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap, Panel,
  MarkerType, useNodesState, useEdgesState, useReactFlow,
  addEdge, reconnectEdge,
  type Node, type Edge, type Connection, type NodeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { ssiNodes } from '../../data/nodes/nodes';
import { ssiEdges } from '../../data/edges/edges';
import { ssiFlows } from '../../data/flows/flows';
import { useAppStore } from '../../store/useAppStore';
import { ActorNode } from './nodes/ActorNode';
import { InfrastructureNode } from './nodes/InfrastructureNode';
import { DataObjectNode } from './nodes/DataObjectNode';
import { KeyPairNode } from './nodes/KeyPairNode';
import { CredentialCardNode } from './nodes/CredentialCardNode';
import { WscdNode } from './nodes/WscdNode';
import { NonceNode } from './nodes/NonceNode';
import { CustomEdge } from './edges/CustomEdge';
import { FloatingCallout } from '../FloatingCallout/FloatingCallout';
import type { ProtocolId } from '../../types';

const nodeTypes = {
  actor: ActorNode,
  infrastructure: InfrastructureNode,
  dataObject: DataObjectNode,
  keyPair: KeyPairNode,
  credentialCard: CredentialCardNode,
  wscdNode: WscdNode,
  nonceNode: NonceNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

// ─── Layout persistence ────────────────────────────────────────────────────────

type SavedLayout = Record<string, { x: number; y: number }>;

function storageKey(protocol: ProtocolId) {
  return `ssi-layout-${protocol}`;
}

function loadLayout(protocol: ProtocolId): SavedLayout {
  try {
    const raw = localStorage.getItem(storageKey(protocol));
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveLayout(protocol: ProtocolId, nodes: Node[]) {
  const layout: SavedLayout = {};
  nodes.forEach(n => { layout[n.id] = { x: n.position.x, y: n.position.y }; });
  localStorage.setItem(storageKey(protocol), JSON.stringify(layout));
}

// ─── Node / edge builders ─────────────────────────────────────────────────────

function buildRFNodes(
  protocol: ProtocolId,
  activeNodes: string[],
  hasFlow: boolean,
  savedLayout: SavedLayout = {},
): Node[] {
  return ssiNodes
    .filter((n) => n.protocols?.[protocol]?.visible !== false)
    .map((n) => ({
      id: n.id,
      type: n.nodeType,
      position: savedLayout[n.id] ?? n.position,
      data: { ...n } as unknown as Record<string, unknown>,
      style: {
        opacity: hasFlow ? (activeNodes.includes(n.id) ? 1 : 0.25) : 1,
        transition: 'opacity 0.3s',
      },
    }));
}

function buildRFEdges(
  protocol: ProtocolId,
  activeEdges: string[],
  hasFlow: boolean,
): Edge[] {
  return ssiEdges
    .filter((e) => e.protocols?.[protocol]?.visible !== false)
    .map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'custom',
      reconnectable: true,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: hasFlow && !activeEdges.includes(e.id) ? '#374151' : undefined,
      },
      data: {
        kind: e.kind,
        label: e.label,
        protocol,
        protocols: e.protocols,
      } as unknown as Record<string, unknown>,
      style: {
        opacity: hasFlow ? (activeEdges.includes(e.id) ? 1 : 0.15) : 1,
        transition: 'opacity 0.3s',
      },
    }));
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DiagramCanvas() {
  const { protocol, activeFlow, activeStep, selectNode, selectEdge } = useAppStore();
  const { fitView } = useReactFlow();

  // Re-fit on orientation change / resize (important on mobile)
  useEffect(() => {
    const h = () => fitView({ padding: 0.15, duration: 300 });
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, [fitView]);

  const currentFlow = useMemo(
    () => ssiFlows.find((f) => f.id === activeFlow),
    [activeFlow],
  );

  const currentStep = currentFlow?.steps[activeStep];
  const activeNodes = currentStep?.activeNodes ?? [];
  const activeEdges = currentStep?.activeEdges ?? [];
  const hasFlow = !!activeFlow;

  const [nodes, setNodes, onNodesChange] = useNodesState(
    buildRFNodes(protocol, activeNodes, hasFlow, loadLayout(protocol)),
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    buildRFEdges(protocol, activeEdges, hasFlow),
  );

  // ── Protocol changes → full rebuild with saved positions ───────────────────
  useEffect(() => {
    const saved = loadLayout(protocol);
    setNodes(buildRFNodes(protocol, activeNodes, hasFlow, saved));
    setEdges(buildRFEdges(protocol, activeEdges, hasFlow));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [protocol]);

  // ── Step / flow changes → only update opacity, preserve positions ──────────
  useEffect(() => {
    setNodes(nds => nds.map(n => ({
      ...n,
      style: {
        ...n.style,
        opacity: hasFlow ? (activeNodes.includes(n.id) ? 1 : 0.25) : 1,
        transition: 'opacity 0.3s',
      },
    })));
    setEdges(eds => eds.map(e => ({
      ...e,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: hasFlow && !activeEdges.includes(e.id) ? '#374151' : undefined,
      },
      style: {
        ...e.style,
        opacity: hasFlow ? (activeEdges.includes(e.id) ? 1 : 0.15) : 1,
        transition: 'opacity 0.3s',
      },
    })));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFlow, activeStep]);

  // ── Save positions after any node drag ────────────────────────────────────
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    onNodesChange(changes);
    // After position changes settle, persist the current layout
    const hasDrag = changes.some(c => c.type === 'position' && !c.dragging);
    if (hasDrag) {
      // Use a tiny timeout so React has applied the change before we read state
      setTimeout(() => {
        setNodes(current => {
          saveLayout(protocol, current);
          return current;
        });
      }, 50);
    }
  }, [onNodesChange, setNodes, protocol]);

  // ── Reconnect edges ────────────────────────────────────────────────────────
  const onReconnect = useCallback(
    (oldEdge: Edge, newConnection: Connection) =>
      setEdges(eds => reconnectEdge(oldEdge, newConnection, eds)),
    [setEdges],
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges(eds => addEdge({ ...connection, type: 'custom', reconnectable: true }, eds)),
    [setEdges],
  );

  const onNodeClick = useCallback((_: unknown, node: Node) => {
    selectNode(node.id);
  }, [selectNode]);

  const onEdgeClick = useCallback((_: unknown, edge: Edge) => {
    selectEdge(edge.id);
  }, [selectEdge]);

  const onPaneClick = useCallback(() => {
    selectNode(null);
    selectEdge(null);
  }, [selectNode, selectEdge]);

  // ── Layout export / import / reset ────────────────────────────────────────
  const exportLayout = useCallback(() => {
    const layout: SavedLayout = {};
    setNodes(current => {
      current.forEach(n => { layout[n.id] = { x: n.position.x, y: n.position.y }; });
      return current;
    });
    setTimeout(() => {
      navigator.clipboard.writeText(JSON.stringify(layout))
        .then(() => alert('Layout copied to clipboard — paste it on another device using "Import layout"'))
        .catch(() => alert('Copy failed — check clipboard permissions'));
    }, 60);
  }, [setNodes]);

  const importLayout = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      const layout: SavedLayout = JSON.parse(text);
      localStorage.setItem(storageKey(protocol), JSON.stringify(layout));
      setNodes(nds => nds.map(n => layout[n.id]
        ? { ...n, position: layout[n.id] }
        : n,
      ));
    } catch {
      alert('Could not read layout from clipboard — copy it first from another device');
    }
  }, [protocol, setNodes]);

  const resetLayout = useCallback(() => {
    localStorage.removeItem(storageKey(protocol));
    setNodes(buildRFNodes(protocol, activeNodes, hasFlow, {}));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [protocol, activeNodes, hasFlow]);

  return (
    <div className="w-full h-full relative">
      <FloatingCallout />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onReconnect={onReconnect}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        minZoom={0.3}
        maxZoom={3}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        colorMode="dark"
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#334155" gap={20} size={1} />
        <Controls
          className="!bg-gray-800 !border-gray-600 [&>button]:!bg-gray-800 [&>button]:!text-gray-300 [&>button:hover]:!bg-gray-700"
        />
        <MiniMap
          nodeColor={(n) => {
            const node = ssiNodes.find((s) => s.id === n.id);
            if (!node) return '#475569';
            const colors: Record<string, string> = {
              issuer: '#3B82F6', holder: '#22C55E', verifier: '#F97316',
              trust: '#A855F7', revocation: '#EF4444', mediation: '#14B8A6',
            };
            return colors[node.category] ?? '#475569';
          }}
          className="!bg-gray-900 !border-gray-700 hidden sm:block"
          maskColor="rgba(15,23,42,0.7)"
        />

        {/* Layout toolbar */}
        <Panel position="top-right" className="flex gap-1">
          <button
            onClick={exportLayout}
            title="Copy layout to clipboard (for transferring to another device)"
            className="px-2 py-1 rounded bg-gray-800 border border-gray-600 text-gray-300 text-[10px] hover:bg-gray-700 transition-colors"
          >
            Copy layout
          </button>
          <button
            onClick={importLayout}
            title="Paste layout from clipboard"
            className="px-2 py-1 rounded bg-gray-800 border border-gray-600 text-gray-300 text-[10px] hover:bg-gray-700 transition-colors"
          >
            Import
          </button>
          <button
            onClick={resetLayout}
            title="Reset to default positions"
            className="px-2 py-1 rounded bg-gray-800 border border-gray-600 text-gray-400 text-[10px] hover:bg-gray-700 transition-colors"
          >
            Reset layout
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
