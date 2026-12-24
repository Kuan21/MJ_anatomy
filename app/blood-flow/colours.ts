/** Colours of the flow (light enough to be read on the red and blue of the vessels). */
export const FLOW_COLOURS = {artery: '#ff8a5c', vein: '#6fc3ff', portal: '#c9a2ff', motor: '#5fe08a', visceral: '#d6ec3f', sensory: '#ff7fd0'} as const;
/** Colour of the name and of the outward pulses of a vessel or nerve. */
export const flowColour = (v: {kind: 'artery' | 'vein' | 'nerve'; portal?: boolean; sense?: string; visceral?: boolean}): string => v.kind === 'nerve' ? FLOW_COLOURS[v.sense === 'in' ? 'sensory' : v.visceral ? 'visceral' : 'motor'] : FLOW_COLOURS[v.portal ? 'portal' : v.kind];
