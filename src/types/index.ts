export type ProtocolId = 'generic' | 'mdoc' | 'sdjwt' | 'w3cvc' | 'eudi' | 'apple';

export type NodeCategory =
  | 'issuer' | 'holder' | 'verifier'
  | 'trust' | 'revocation' | 'mediation'
  | 'credential' | 'issuerKey' | 'holderKey' | 'verifierKey'
  | 'nonce' | 'wscd' | 'certchain';

export type NodeType = 'actor' | 'infrastructure' | 'dataObject' | 'keyPair' | 'credentialCard' | 'wscdNode' | 'nonceNode';

export type FlowType = 'issuance' | 'presentation' | 'verification' | 'lifecycle';

export type LifecyclePhase = 'setup' | 'wallet' | 'issuance' | 'presentation' | 'verification';

export type EdgeKind =
  | 'issuance' | 'presentation' | 'trust'
  | 'revocation' | 'key' | 'transport' | 'verifierAuth';

export interface ThreatReference {
  id: string;
  name: string;
  mechanism: string;
}

export interface MechanismReference {
  id: string;
  name: string;
}

export interface NodeDetail {
  overview: string;
  analogy: string;
  protocolRole: Record<ProtocolId, string>;
  threats: ThreatReference[];
  mechanisms: MechanismReference[];
}

export interface ProtocolOverride {
  label?: string;
  sublabel?: string;
  visible?: boolean;
}

export interface SSINodeData {
  id: string;
  nodeType: NodeType;
  category: NodeCategory;
  label: string;
  sublabel?: string;
  icon: string;
  tooltip: string;
  detail: NodeDetail;
  protocols: Partial<Record<ProtocolId, ProtocolOverride>>;
  position: { x: number; y: number };
}

export interface SSIEdgeData {
  id: string;
  source: string;
  target: string;
  kind: EdgeKind;
  label: string;
  tooltip: string;
  animated?: boolean;
  protocols?: Partial<Record<ProtocolId, { label?: string; visible?: boolean }>>;
  detail: {
    flowName: string;
    direction: string;
    description: string;
    steps: string[];
    security: string[];
  };
}

export interface FlowStep {
  stepNumber: number;
  title: string;
  description: string;
  activeNodes: string[];
  activeEdges: string[];
  cryptoOperation?: string;
  securityProperty?: string;
  // Lifecycle-specific
  phase?: LifecyclePhase;
  protocolLabel?: string;
  calloutNodeId?: string;   // which node to anchor the callout near
  calloutText?: string;     // short annotation shown near the node
}

export interface SSIFlow {
  id: FlowType;
  name: string;
  steps: FlowStep[];
}

export interface Threat {
  id: string;
  name: string;
  description: string;
  countermeasure: string;
  mechanism: string;
}

export interface Mechanism {
  id: string;
  name: string;
  explanation: string;
  threatsМitigated: string[];
  protocolVariation?: Partial<Record<ProtocolId, string>>;
}

export interface AppState {
  protocol: ProtocolId;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  activeFlow: FlowType | null;
  activeStep: number;
  isPlaying: boolean;
  legendOpen: boolean;
  helpOpen: boolean;
  darkMode: boolean;
  toast: string | null;
}
