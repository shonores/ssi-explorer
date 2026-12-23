import { create } from 'zustand';
import { parseDeepLink, syncUrl } from '../lib/deepLink';
import type { AppState, ProtocolId, FlowType } from '../types';

interface AppStore extends AppState {
  setProtocol: (p: ProtocolId) => void;
  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  setActiveFlow: (f: FlowType | null) => void;
  setActiveStep: (s: number) => void;
  togglePlay: () => void;
  toggleLegend: () => void;
  toggleHelp: () => void;
  toggleDarkMode: () => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  ...parseDeepLink(window.location.search),
  selectedNodeId: null,
  selectedEdgeId: null,
  isPlaying: false,
  legendOpen: false,
  helpOpen: false,
  darkMode: true,
  toast: null,

  setProtocol: (protocol) =>
    set(() => ({
      protocol,
      selectedNodeId: null,
      selectedEdgeId: null,
      isPlaying: false,
      toast: `Switched to ${protocolName(protocol)}`,
    })),

  selectNode: (selectedNodeId) =>
    set({ selectedNodeId, selectedEdgeId: null }),

  selectEdge: (selectedEdgeId) =>
    set({ selectedEdgeId, selectedNodeId: null }),

  setActiveFlow: (activeFlow) =>
    set({ activeFlow, activeStep: 0, isPlaying: false }),

  setActiveStep: (activeStep) => set({ activeStep }),

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),

  toggleLegend: () => set((s) => ({ legendOpen: !s.legendOpen })),

  toggleHelp: () => set((s) => ({ helpOpen: !s.helpOpen })),

  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

  showToast: (toast) => set({ toast }),

  clearToast: () => set({ toast: null }),
}));

useAppStore.subscribe(syncUrl);

function protocolName(p: ProtocolId): string {
  const names: Record<ProtocolId, string> = {
    generic: 'Generic SSI',
    mdoc: 'mDoc / ISO 18013-5',
    eudi: 'EUDI Wallet',
    apple: 'Apple Wallet',
    sdjwt: 'SD-JWT VC',
    w3cvc: 'W3C VC 2.0',
  };
  return names[p];
}
