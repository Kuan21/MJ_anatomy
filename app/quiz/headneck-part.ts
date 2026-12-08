import type {QuizCatalogue, QuizStructure} from './catalogue';
import PART from './headneck-part.json';

/**
 * Head or neck? The Quiz, the learning levels and the mock exam list 頭 and 頸 as two separate ranges over the one head-and-neck question bank. A structure belongs to the head part, the neck part or both
 * (a structure that both parts name is asked in both). The names come from app/quiz/headneck-part.json (scripts/build-headneck-parts.mjs, built from the head and neck parts of the summary checklist); a structure that
 * the checklist does not name follows its section and a few name rules. Pure functions, shared by the viewer, the setup pages and scripts/test-quiz-headneck-split.mjs.
 */
export type HeadNeckPart = 'head' | 'neck';
const norm = (s: string) => s.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const NECK_ORAL = /pharyn|laryn|crico|arytenoid|thyroid|thyro|epiglott|hyoid|trachea|vocal|pretracheal/;
const NECK_NERVE = /cervical|phrenic|ansa|sympathetic|stellate|great auricular|lesser occipital|transverse cervical|supraclavicular|dorsal scapular|suprascapular|brachial/;
const NECK_VESSEL = /thyroid|cervical|jugular|subclavian|vertebral|suprascapular|carotid sinus/;

/** 'h' head, 'n' neck, 'b' both. */
export function partOf(name: string, section: string): 'h' | 'n' | 'b' {
  const n = norm(name), listed = (PART as Record<string, 'h' | 'n' | 'b'>)[n];
  if (listed) return listed;
  switch (section) {
    case 'cervical': case 'neck': return 'n';
    case 'oral': return NECK_ORAL.test(n) ? 'n' : 'h';
    case 'nerves': return NECK_NERVE.test(n) ? 'n' : 'h';
    case 'vessels': return NECK_VESSEL.test(n) ? 'n' : 'h';
    default: return 'h';
  }
}
export const inPart = (s: Pick<QuizStructure, 'name' | 'sections'>, part: HeadNeckPart): boolean => {
  const p = partOf(s.name, s.sections[0] ?? '');
  return p === 'b' || p === (part === 'head' ? 'h' : 'n');
};
/** The question bank of one part: the structures of the other part stay in the scene (drawn as context, never asked, not in the lessons or the mock exam). */
export function viewOfPart(data: QuizCatalogue, part: HeadNeckPart): QuizCatalogue {
  return {...data, structures: data.structures.map(s => inPart(s, part) ? s : {...s, availability: {levels: [], lessons: false, exam: false}, viewOnly: true as const})};
}
/** A setup remembered before 頭 and 頸 were separate: the head-and-neck choice becomes the same choice for both. */
export function splitHeadNeckChoice(regions: Record<string, unknown> | undefined): [string, unknown][] {
  const out: [string, unknown][] = [];
  for (const [id, sections] of Object.entries(regions ?? {})) {
    if (id !== 'head-neck') {out.push([id, sections]); continue;}
    out.push(['head', sections], ['neck', sections]);
  }
  return out;
}
