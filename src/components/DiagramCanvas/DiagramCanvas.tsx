import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  MarkerType, useNodesState, useEdgesState, useReactFlow,
  type Node, type Edge,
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

function buildRFNodes(protocol: ProtocolId, activeNodes: string[], hasFlow: boolean): Node[] {
  return ssiNodes
    .filter((n) => {
      const override = n.protocols?.[protocol];
      return override?.visible !== false;
    })
    .map((n) => ({
      id: n.id,
      type: n.nodeType,
      position: n.position,
      data: { ...n } as unknown as Record<string, unknown>,
      style: {
        opacity: hasFlow ? (activeNodes.includes(n.id) ? 1 : 0.25) : 1,
        transition: 'opacity 0.3s',
      },
    }));
}

function buildRFEdges(protocol: ProtocolId, activeEdges: string[], hasFlow: boolean): Edge[] {
  return ssiEdges
    .filter((e) => {
      const protoOverride = e.protocols?.[protocol];
      return protoOverride?.visible !== false;
    })
    .map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: 'custom',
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
    buildRFNodes(protocol, activeNodes, hasFlow),
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    buildRFEdges(protocol, activeEdges, hasFlow),
  );

  // Rebuild when protocol / flow step changes
  useEffect(() => {
    setNodes(buildRFNodes(protocol, activeNodes, hasFlow));
    setEdges(buildRFEdges(protocol, activeEdges, hasFlow));
  }, [protocol, activeFlow, activeStep]);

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

  return (
    <div className="w-full h-full relative">
      <FloatingCallout />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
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
      </ReactFlow>
    </div>
  );
}
