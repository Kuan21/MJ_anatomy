import type {OrganSectionState} from './organ-detail-layout';

/** English and Taiwan Chinese text of one card field. */
export interface Bi {en: string; zh: string}
/** Card of one structure. Fields are filled by structure type: organs and regions (location, relations, supply, nerves, function); ducts and ligaments (course, connections, contents). */
export interface OrganCard {
  /** Position in the body and in the organ. */
  loc?: Bi;
  /** Neighbouring structures. */
  rel?: Bi;
  /** Course and connections (ducts, ligaments, vessels inside the organ). */
  course?: Bi;
  /** What passes through / what is contained. */
  contents?: Bi;
  blood?: Bi;
  nerve?: Bi;
  fn?: Bi;
  note?: Bi;
  /** Keys of related structures (shown as links). */
  links?: string[];
}
export interface OrganGroupDef {id: string; en: string; zh: string; /** peel order: layer < peel is removed; -1 = never peeled */ layer: number; on: boolean; /** The parts of this group show while one of them is selected even when the group is switched off (large translucent bodies that would hide the organs if they were always on). */ showSelected?: boolean}
export interface OrganPartDef {
  key: string;
  en: string;
  zh: string;
  group: string;
  color: string;
  opacity?: number;
  /** Surface marking: a set of triangles of the host mesh (channel 'zone' = partition of the surface, 'line' = strips and patches over it). */
  mark?: {host: string; channel: 'zone' | 'line'; values: number[]};
  /** A position term (curvature, notch, flexure, surface): a name for a part of the organ's outline, not a structure of its own. Its marking is hidden and is shown only while it is selected. */
  term?: boolean;
  /** Built by us from the shape of the neighbouring structures (shown as 示意). */
  schematic?: boolean;
  /** Quiz: false = not asked (an aggregate of other markings). */
  quiz?: false;
  /** Quiz category of the structure (default: the organ's own system); vessels and nerves are asked as arteries, veins and nerves. */
  quizSystem?: 'viscera' | 'arterial' | 'venous' | 'nervous';
  /** Quiz side of a paired structure (default midline). */
  side?: 'left' | 'right' | 'midline';
  /** Keys of structures that are highlighted together with this one while it is selected (a space or group named by its boundary or contents); they show even when their group is hidden. */
  members?: string[];
  /** With `members`: the highlighted members keep their own colours (instead of the selection colour). */
  memberColors?: boolean;
  /** No mesh: the card only. */
  cardOnly?: boolean;
  card?: OrganCard;
}
/** A one-click arrangement of the groups: the listed groups are shown, the others hidden; `ghost` groups are drawn as a faint shell for orientation; `glass` makes the organ wall see-through. */
export interface OrganPreset {id: string; en: string; zh: string; show: string[]; ghost?: string[]; glass?: boolean; zones?: boolean}
export interface OrganDef {
  id: string;
  /** "胃" */
  zh: string;
  en: string;
  manifest: string;
  groups: OrganGroupDef[];
  parts: OrganPartDef[];
  /** Meshes (manifest ids) that make up the organ itself; context meshes are left out of the framing and the section range. */
  coreGroups: string[];
  /** Neighbouring parts the first view frames together with the organ (the core groups), so the opening view places the organ instead of being a close-up. */
  frameParts?: string[];
  /** Explanation of the layers, in order. */
  peelNote: string;
  scope: string[];
  /** Groups whose meshes turn see-through with the glass switch (default: the wall of the organ). */
  glassGroups?: string[];
  /** Label of the glass switch (default: Glass wall｜<organ>壁透明). */
  glassLabel?: Bi;
  /** One-click arrangements shown above the structure list (organ only, one system at a time, everything). */
  presets?: OrganPreset[];
  /** Default state of the surface-zone colouring. */
  zonesDefault?: boolean;
  /** Cut surfaces drawn per part in the part's own colour (stencil caps), so a section shows the layers one by one; default: one cut colour for every part. */
  partCuts?: boolean;
}
export type OrganView = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'fit';
export interface OrganViewState {
  hiddenGroups: string[];
  hiddenParts: string[];
  peel: number;
  isolate: string[] | null;
  selectedIds: string[];
  section: OrganSectionState;
  zones: boolean;
  /** Groups drawn as a faint shell (not clickable) even if they are hidden. */
  ghost: string[];
  /** The organ wall is see-through, so the vessels and nerves behind it show. */
  glass: boolean;
  command: {id: number; view: OrganView; focus?: string[]};
}
