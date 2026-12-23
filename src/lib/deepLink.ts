import { ssiFlows } from '../data/flows/flows';
import type { AppState, FlowType, ProtocolId } from '../types';

// The view lives in the query string, so any step can be linked to:
//   /?profile=eudi&flow=lifecycle&step=15
// `step` is the number shown on screen (starts at 1). Default values are left
// out, and parameters that are not ours (e.g. utm_source) are kept.

type LinkableState = Pick<AppState, 'protocol' | 'activeFlow' | 'activeStep'>;

const PROTOCOLS: Record<ProtocolId, true> = {
  generic: true, mdoc: true, sdjwt: true, w3cvc: true, eudi: true, apple: true,
};

function isProtocol(value: string | null): value is ProtocolId {
  return value !== null && Object.hasOwn(PROTOCOLS, value);
}

export function parseDeepLink(search: string): LinkableState {
  const params = new URLSearchParams(search);
  const profile = params.get('profile');
  const flow = ssiFlows.find((f) => f.id === params.get('flow'));
  const step = Number(params.get('step'));
  const stepExists = !!flow && Number.isInteger(step) && step >= 1 && step <= flow.steps.length;

  return {
    protocol: isProtocol(profile) ? profile : 'generic',
    activeFlow: (flow?.id ?? null) as FlowType | null,
    activeStep: stepExists ? step - 1 : 0,
  };
}

export function buildSearch(state: LinkableState, currentSearch: string): string {
  const params = new URLSearchParams(currentSearch);
  params.delete('profile');
  params.delete('flow');
  params.delete('step');
  if (state.protocol !== 'generic') params.set('profile', state.protocol);
  if (state.activeFlow) {
    params.set('flow', state.activeFlow);
    params.set('step', String(state.activeStep + 1));
  }
  const search = params.toString();
  return search ? `?${search}` : '';
}

/** Keeps the address bar in step with the app, without adding history entries. */
export function syncUrl(state: LinkableState) {
  const search = buildSearch(state, window.location.search);
  if (search === window.location.search) return;
  window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
}
