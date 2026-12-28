// Eye quiz (Quiz → 器官 → 眼): which structure lies in front of another when the left orbit is looked at from outside (decides what is drawn as glass in a question, see coversEyeTarget).
// The depth follows the peel order of the eye detail mode (app/organ/eye-catalogue.ts EYE_PEEL, layers of app/mj-eye-atlas.ts EYE_LAYERS): bony orbit, eyelids and lacrimal apparatus, the contents of the orbit
// (muscles, nerves, artery, optic nerve), the fibrous coat, the uvea, the retina and lens, the landmarks of the retina. The aqueous humour and the vitreous body are transparent: they are glass in every question except their own.

export type EyeLayer = 'bone' | 'opening' | 'adnexa' | 'orbital' | 'fibrous' | 'uveal' | 'inner' | 'landmark' | 'media';
const DEPTH: Record<EyeLayer, number> = {bone: 0, opening: .5, adnexa: 1, orbital: 2, fibrous: 3, uveal: 4, inner: 5, landmark: 6, media: 7};
/** The depth layer of a structure of the eye model, by the index of its layer in EYE_LAYERS (0 bony orbit … 14 retinal landmarks). */
export function eyeLayerOf(layerIndex: number): EyeLayer {
  switch (layerIndex) {
    case 0: return 'bone';
    case 1: case 2: return 'adnexa';
    case 3: case 4: case 5: case 6: return 'orbital';
    case 7: case 8: return 'fibrous';
    case 9: case 12: return 'uveal';
    case 10: case 13: return 'inner';
    case 14: return 'landmark';
    case 11: return 'media';
    default: throw new Error(`unknown eye layer ${layerIndex}`);
  }
}
/** `other` is drawn as faint glass (and cannot be picked) while `target` is the question when it lies outside the target (every structure of an outer layer) or is a transparent medium of the eye. */
export function coversEyeTarget(target: {layer?: string} | undefined, other: {layer?: string}): boolean {
  const a = DEPTH[target?.layer as EyeLayer], b = DEPTH[other.layer as EyeLayer];
  if (a === undefined || b === undefined) return false;
  if (other.layer === 'media') return target?.layer !== 'media';
  return b < a;
}

/** Other wordings of the structures of the eye model that the typed-answer quiz accepts (keyed by the structure's name in lower case); the wording of the required-structure list comes first.
 * The same shape as app/quiz/synonyms.ts, kept here so that the owner's review list (REVIEW_LOG.md, frozen) is not involved. */
export const EYE_NAME_ROWS: Record<string, {en?: string[]; zh?: string[]}> = {
  'suspensory ligament of lens': {en: ['zonular fibers', 'zonule', 'ciliary zonule'], zh: ['懸韌帶', '小帶纖維']},
  'aqueous humor': {en: ['aqueous humour'], zh: ['水樣狀液']},
  'vitreous body': {en: ['vitreous humor', 'vitreous humour'], zh: ['玻璃狀液']},
  'corneoscleral junction': {en: ['corneal limbus', 'limbus'], zh: ['角膜緣']},
  'optic disc': {en: ['blind spot', 'optic nerve head'], zh: ['盲點', '視神經盤']},
  'trochlea of superior oblique': {en: ['trochlea'], zh: ['上斜肌滑車']},
  'maxillary bone': {en: ['maxilla'], zh: ['上頜骨', '上顎骨']},
  'inferior orbital fissure': {en: ['infraorbital fissure'], zh: ['下眶裂']},
  'superior orbital fissure': {en: [], zh: ['上眶裂', '眶上裂']},
  'abducens nerve': {en: ['CN VI', 'sixth cranial nerve'], zh: []},
  'oculomotor nerve': {en: ['CN III', 'third cranial nerve'], zh: []},
  'supraorbital foramen': {en: ['supraorbital notch'], zh: ['眶上切跡']},
  'superior branch of oculomotor nerve': {en: ['superior division of oculomotor nerve'], zh: []},
  'inferior branch of oculomotor nerve': {en: ['inferior division of oculomotor nerve'], zh: []},
  'lacrimal nerve': {en: [], zh: ['淚腺神經']},
  'long ciliary nerve': {en: [], zh: ['睫狀長神經']},
  'short ciliary nerve': {en: [], zh: ['睫狀短神經']},
  'anterior ethmoidal nerve': {en: [], zh: ['篩前神經']},
  'posterior ethmoidal nerve': {en: [], zh: ['篩後神經']},
};

/**
 * The eye structures asked by default (學習, Quiz and the mock exam): the contents of the orbit that the course requires (extra-ocular muscles, common tendinous ring, lacrimal gland, the nerves,
 * artery and veins of the orbit, optic nerve, zygomatic bone and the openings of the orbit). Every other structure of the eye model (the eyeball, the eyelids, the lacrimal passages, the other
 * orbital bones, the visual pathway behind the chiasm) is asked only when 「延伸範圍」 is switched on. Names as in app/mj-eye-atlas.ts and app/mj-eye-openings.ts (decided by the owner 2026-12-20).
 */
export const EYE_CORE: readonly string[] = [
  // muscles, ring, gland
  'Superior rectus', 'Inferior rectus', 'Medial rectus', 'Lateral rectus', 'Superior oblique', 'Inferior oblique', 'Levator palpebrae superioris', 'Common tendinous ring', 'Lacrimal gland',
  // nerves
  'Oculomotor nerve', 'Superior branch of oculomotor nerve', 'Inferior branch of oculomotor nerve', 'Trochlear nerve', 'Abducens nerve', 'Ophthalmic nerve', 'Frontal nerve', 'Supraorbital nerve',
  'Supratrochlear nerve', 'Infraorbital nerve', 'Lacrimal nerve', 'Nasociliary nerve', 'Ciliary ganglion', 'Short ciliary nerve', 'Long ciliary nerve', 'Infratrochlear nerve',
  'Anterior ethmoidal nerve', 'Posterior ethmoidal nerve',
  // vessels, optic nerve, bone, openings
  'Ophthalmic artery', 'Superior ophthalmic vein', 'Inferior ophthalmic vein', 'Optic nerve', 'Zygomatic bone', 'Optic canal', 'Superior orbital fissure', 'Supraorbital foramen', 'Infraorbital foramen',
  // added 2026-12-21: the optic chiasm, and the other openings of the orbit (the openings of the skull stay in the default range)
  'Optic chiasm', 'Inferior orbital fissure', 'Anterior ethmoidal foramen', 'Posterior ethmoidal foramen',
  // added 2026-12-28: the branches of the ophthalmic artery and the infraorbital artery (PR #752), all on the required list
  'Central artery of retina', 'Lacrimal artery', 'Posterior ciliary artery', 'Supraorbital artery', 'Posterior ethmoidal artery', 'Anterior ethmoidal artery',
  'Supratrochlear artery', 'Dorsal nasal artery', 'Infraorbital artery',
];
