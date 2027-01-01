// Blood-flow animation: data formats. Three files, kept apart on purpose:
//   scripts/blood-flow/data/<region>.json   FlowRegionData  what joins what (names only; checked by a person), one file per region
//   public/models/blood-flow/<region>.json  FlowNetwork     built from it and the meshes by scripts/build-blood-flow.mjs (centrelines, directions, gaps)
//   app/blood-flow/plan.ts                  FlowPlan        what plays for the vessel or region picked, worked out in the browser
export type VesselKind = 'artery' | 'vein' | 'nerve';
/** How the signal of a nerve runs along lines that all lead outwards from the brain and spinal cord: out (motor), in (sensory), both (mixed). */
export type NerveSense = 'out' | 'in' | 'both';
export type KindFilter = 'both' | VesselKind;
export interface Text2 {en: string; zh: string}

/** One vessel and what it joins, in the direction the blood runs. Names are the structure names of the site. */
export interface FlowVessel {
  name: string;
  kind: VesselKind;
  /** Artery: the vessel it leaves. Vein: its tributaries. A name that is not in the region's list marks the edge of the region. */
  upstream: string[];
  /** Artery: its branches. Vein: the vessel it drains into. */
  downstream: string[];
  /** Vessels it meets: the blood comes from both sides and meets in between. */
  anastomosis?: string[];
  /** Note for a vessel whose origin varies between people; the animation follows the origin of the model. */
  variation?: Text2;
  /** Other structure names of the site drawn with the same mesh: one flow for all of them. */
  copies?: string[];
  /** a structure that runs where the vessel leaves for one the model does not have (cavernous sinus): only tells its two ends apart */
  beside?: string[];
  /** Chinese name, for a vessel that is no part of the body model of its own (external carotid arteries) */
  zh?: string;
  /** false: the joint is known to be open in the model. The builder measures every joint as well; it never closes one. */
  connected: boolean;
  gap?: {side: 'upstream' | 'downstream'; with: string; reason: string}[];
  /** A vein that spreads out instead of gathering (hepatic portal vein and its branches in the liver). */
  distributes?: boolean;
  /** The blood goes on into these vessels through the tissue of an organ, without a joint in the model (liver: portal branches to hepatic veins). */
  through?: {organ: Text2; to: string[]};
}
export interface FlowRegionData {version: 1; region: string; label: Text2; /** checked data only: false keeps the region out of the site */ready: boolean;/** 'brain': the vessels of the brain detail mode, a model of its own */model?: 'brain'; vessels: FlowVessel[]}

export interface NetworkVessel {
  name: string;
  kind: VesselKind;
  /** ids of the meshes it is made of (the flow is drawn only while one of them is on screen) */
  parts: string[];
  /** its flow starts (artery) or ends (vein) at the edge of the region */
  border?: boolean;
  portal?: boolean;
  /** nerves only (scripts/build-nerve-flow.mjs) */
  sense?: NerveSense;
  /** nerves only: the motor fibres go to organs, vessels and glands */
  visceral?: boolean;
  zh?: string;
  variation?: Text2;
  through?: {organ: Text2; to: number[]};
}
export interface NetworkGap {from: string; to: string; /** wall to wall, mm; null when a mesh is missing */mm: number | null}
export interface FlowNetwork {
  version: 1;
  region: string;
  label: Text2;
  vessels: NetworkVessel[];
  /** x, y, z, radius of every centreline point, in 0.1 mm */
  nodes: number[];
  /** vessel index of every point */
  owner: number[];
  /** pairs of points, from → to, the way the blood runs */
  edges: number[];
  /** joints that are open in the model: no flow across them */
  /** The last `open` edges run across an open joint: they keep the time from one side to the other and are never drawn. */
  open: number;
  gaps: NetworkGap[];
}
export interface FlowIndex {version: 1; regions: {id: string; label: Text2; url: string}[]}
