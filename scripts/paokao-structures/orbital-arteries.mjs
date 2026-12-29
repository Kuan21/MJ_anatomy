// Arteries of the orbit (使用者 2026-12-22): eight branches of the ophthalmic artery (central artery of retina, lacrimal, posterior ciliary, supraorbital,
// posterior and anterior ethmoidal, and its terminal branches supratrochlear and dorsal nasal), its terminal part, and the infraorbital artery, schematic round tubes, left and right.
// The courses are the ones built for the eye detail atlas (scripts/build-eye-atlas.mjs, written to public/models/eye/eye-atlas.json as `fitted[id].course`,
// left orbit, metres): there they are placed between the muscles, nerves, veins and bones of the orbit, which are the same BodyParts3D meshes as here,
// and each starts inside the ophthalmic artery. The front part of the ophthalmic artery lies against the medial roof of the orbit in this atlas, on its far
// side, so its terminal part is added as a schematic tube (使用者 2026-12-24): it leaves the atlas artery where that still lies in the orbit, runs forward under
// the roof along the medial wall to the upper medial corner and divides there into its two terminal branches: the supratrochlear artery, which leaves the
// orbit over the medial part of the supraorbital margin above the trochlea and climbs on the front of the frontal bone (使用者 2026-12-23: it does not cross
// the frontal sinus), and the dorsal nasal artery, which leaves below the trochlea and runs down on the side of the root of the nose. The terminal part is
// a part of the ophthalmic artery (same name and concept, selected and hidden with it). The right side is the mirror image (the atlas orbit is symmetric).
// The infraorbital artery is a branch of the third part of the maxillary artery, not of the ophthalmic artery: here it starts on the last ring of the
// maxillary artery as eca-branches.mjs draws it (in the pterygopalatine fossa), goes up through the inferior orbital fissure to where the eye atlas course
// begins, and then follows that course with the infraorbital nerve through the groove and canal to the infraorbital foramen. Only the short part from the
// maxillary artery to the fissure is pushed clear of the bones with the rest.
// Every path is pushed off the bone surfaces it runs close to (relax of eca-branches.mjs). The parts that lie deeper in a bone stay where they are: the skull meshes
// have no open canals or foramina (ethmoidal foramina, infraorbital canal), and the first branches start at the optic canal. Those stretches are listed in
// docs/stability-known.json, like the nerves they run with (使用者 2026-12-23 批准).
import fs from 'node:fs';
import {BRANCHES, SIDES, SOLIDS, buildBranches, spline, relax, roundTube, SIDES_OF_TUBE} from './eca-branches.mjs';

const root = new URL('../../', import.meta.url);
const NOTE = ['Schematic vessel: its course follows the standard description and it starts from its parent artery as drawn here; calibre and the smallest twigs are typical values.', '示意血管：走向依標準解剖描述，由本站畫出的母動脈發出；粗細與最細的分支為典型值。'];

/** id in the eye atlas, English and Chinese name, radius (mm), card (origin, course, supply). */
export const ORBITAL_ARTERIES = [
  {id: 'central-retinal-artery', en: 'central artery of retina', zh: '視網膜中央動脈', r: .3,
    card: {origin: ['Ophthalmic artery, near the optic canal (usually its first branch)', '眼動脈，在視神經管附近發出（通常是第一條分支）'],
      course: ['Runs forward below the optic nerve, enters the nerve about 1 cm behind the eyeball and runs in its centre to the optic disc', '沿視神經下方向前，在眼球後方約 1 公分處穿入視神經，沿神經中央到達視盤'],
      supply: ['Inner layers of the retina; an end artery, so blocking it causes sudden loss of vision', '視網膜內層；屬於終動脈，阻塞時會突然失明']}},
  {id: 'lacrimal-artery', en: 'lacrimal artery', zh: '淚腺動脈', r: .45,
    card: {origin: ['Ophthalmic artery, near the optic canal', '眼動脈，在視神經管附近發出'],
      course: ['Forward along the upper border of the lateral rectus with the lacrimal nerve to the lacrimal gland', '沿外直肌上緣、與淚腺神經同行向前，到達淚腺'],
      supply: ['Lacrimal gland, the eyelids and the conjunctiva; a branch joins the middle meningeal artery', '淚腺、眼瞼與結膜；並有分支與中腦膜動脈相通']}},
  {id: 'posterior-ciliary-artery', en: 'posterior ciliary artery', zh: '後睫動脈', r: .3,
    card: {origin: ['Ophthalmic artery, beside the optic nerve (several branches)', '眼動脈，在視神經旁發出（數條）'],
      course: ['Forward around the optic nerve; pierce the sclera around the entry of the nerve (short posterior ciliary arteries); two long ones run on to the ciliary body', '沿視神經周圍向前，在視神經進入眼球處周圍穿過鞏膜（短後睫動脈）；兩條長後睫動脈再向前到睫狀體'],
      supply: ['Choroid and the outer layers of the retina; ciliary body and iris (long branches)', '脈絡膜與視網膜外層；睫狀體與虹膜（長支）']}},
  {id: 'supraorbital-artery', en: 'supraorbital artery', zh: '眶上動脈', r: .45,
    card: {origin: ['Ophthalmic artery, where it crosses above the optic nerve', '眼動脈跨過視神經上方處'],
      course: ['Up on the medial side of the superior rectus, then forward under the roof of the orbit with the supraorbital nerve and out through the supraorbital notch or foramen', '沿上直肌內側上升，在眶頂下方與眶上神經同行向前，經眶上切跡或眶上孔離開眼眶'],
      supply: ['Upper eyelid, forehead and scalp', '上眼瞼、前額與頭皮']}},
  {id: 'posterior-ethmoidal-artery', en: 'posterior ethmoidal artery', zh: '後篩動脈', r: .35,
    card: {origin: ['Ophthalmic artery, on the medial side of the orbit', '眼動脈，在眼眶內側發出'],
      course: ['Medially between the superior oblique and the medial rectus, through the posterior ethmoidal foramen with the posterior ethmoidal nerve', '在上斜肌與內直肌之間向內側，與後篩神經一起穿過後篩孔'],
      supply: ['Posterior ethmoidal cells, upper nasal cavity and the dura of the anterior cranial fossa', '後篩竇、鼻腔上部與前顱窩硬腦膜']}},
  {id: 'anterior-ethmoidal-artery', en: 'anterior ethmoidal artery', zh: '前篩動脈', r: .4,
    card: {origin: ['Ophthalmic artery, on the medial side of the orbit, in front of the posterior ethmoidal artery', '眼動脈，在眼眶內側、後篩動脈前方發出'],
      course: ['Medially between the superior oblique and the medial rectus, through the anterior ethmoidal foramen with the anterior ethmoidal nerve, then into the anterior cranial fossa and the nasal cavity', '在上斜肌與內直肌之間向內側，與前篩神經一起穿過前篩孔，經前顱窩進入鼻腔'],
      supply: ['Anterior and middle ethmoidal cells, frontal sinus, the dura of the anterior cranial fossa, the front of the nasal septum and the lateral wall of the nose', '前、中篩竇、額竇、前顱窩硬腦膜、鼻中隔前部與鼻腔外側壁']}},
  {id: 'supratrochlear-artery', en: 'supratrochlear artery', zh: '滑車上動脈', r: .45,
    card: {origin: ['Ophthalmic artery: one of its two terminal branches (the other is the dorsal nasal artery)', '眼動脈：兩條終支之一（另一條為鼻背動脈）'],
      course: ['Leaves the orbit at its upper medial corner, above the trochlea, with the supratrochlear nerve, and turns up onto the forehead', '在眼眶內上角、滑車上方，與滑車上神經一起離開眼眶，轉向上到前額'],
      supply: ['Skin and muscles of the medial forehead and the scalp', '前額內側與頭皮的皮膚和肌肉']}},
  {id: 'infraorbital-artery', en: 'infraorbital artery', zh: '眶下動脈', r: .5,
    card: {origin: ['Third part of the maxillary artery, in the pterygopalatine fossa (not a branch of the ophthalmic artery)', '上頜動脈第三段，在翼顎窩內發出（不是眼動脈的分支）'],
      course: ['Through the inferior orbital fissure into the orbit, forward with the infraorbital nerve in the infraorbital groove and canal of the orbital floor, and out onto the face at the infraorbital foramen', '經下眶裂進入眼眶，與眶下神經一起沿眶底的眶下溝與眶下管向前，由眶下孔穿出到面部'],
      supply: ['Inferior rectus and inferior oblique, lacrimal sac, upper front teeth (anterior superior alveolar branches), lower eyelid, side of the nose and upper lip', '下直肌與下斜肌、淚囊、上排前牙（前上齒槽支）、下眼瞼、鼻側與上唇']}},
  {id: 'dorsal-nasal-artery', en: 'dorsal nasal artery', zh: '鼻背動脈', r: .4,
    card: {origin: ['Ophthalmic artery: one of its two terminal branches (the other is the supratrochlear artery)', '眼動脈：兩條終支之一（另一條為滑車上動脈）'],
      course: ['Leaves the orbit at its upper medial corner, below the trochlea and above the medial palpebral ligament, with the infratrochlear nerve, and runs down on the side of the root of the nose', '在眼眶內上角、滑車下方與內眥韌帶上方，與滑車下神經一起離開眼眶，沿鼻根側面向下走'],
      supply: ['Skin of the root and dorsum of the nose and the lacrimal sac; joins the angular artery (end of the facial artery)', '鼻根與鼻背的皮膚及淚囊；與內眥動脈（顏面動脈末段）吻合']}},
];

const eye = JSON.parse(fs.readFileSync(new URL('public/models/eye/eye-atlas.json', root)));
const mirror = (p, sx) => [p[0] * sx, p[1], p[2]];
// The right orbit of the atlas is not quite the mirror image of the left at its upper medial corner: the roof and the medial wall come about 1 mm further in.
// There the terminal part of the ophthalmic artery is moved this far laterally and down (metres; full along the terminal part after its first 4 mm, and fading
// over the first 8 mm of the two terminal branches), so that it stays in the orbit, below the bone.
const RIGHT_END_SHIFT = [-.001, -.001, 0];
const TERMINAL = new Set(['supratrochlear-artery', 'dorsal-nasal-artery']);
const shifted = (path, S, from, to) => {
  if (S.sx > 0) return path;
  let arc = 0; return path.map((p, i) => { if (i) arc += Math.hypot(...p.map((v, k) => v - path[i - 1][k])); const f = Math.max(0, Math.min(1, (arc - from) / (to - from))); return p.map((v, k) => v + RIGHT_END_SHIFT[k] * f); });
};
const BONES = S => ['Frontal bone', 'Sphenoid bone', 'Ethmoid', `${S.w} maxilla`, `${S.w} zygomatic bone`, `${S.w} lacrimal bone`, `${S.w} palatine bone`, `${S.w} nasal bone`];

export default function orbitalArteries(U, w) {
  const out = [];
  for (const S of SIDES) {
    let maxillary = null;
    for (const def of ORBITAL_ARTERIES) {
      const course = eye.fitted[def.id]?.course;
      if (!course) throw new Error(`orbital-arteries: the eye atlas has no course for ${def.id} (run npm run build:eye)`);
      const r = def.r / 1000, tubes = [];
      for (const piece of course) {
        let path = spline(piece.map(p => mirror(p, S.sx)));
        if (TERMINAL.has(def.id)) path = shifted(path, S, .008, 0);
        if (def.id === 'infraorbital-artery') {
          // from the last ring of the maxillary artery (pterygopalatine fossa) up to the inferior orbital fissure, pushed clear of the bones, then the course in the orbit
          maxillary ??= buildBranches(U, S, BRANCHES.filter(d => d.key === 'maxillary artery'))['maxillary artery'];
          const end = maxillary.path[maxillary.path.length - 1], start = path[0], mid = [0, 1, 2].map(k => (end[k] + start[k]) / 2 + (k === 1 ? .002 : 0));
          path = [...spline([end, mid, start]).slice(0, -1), ...path];
        }
        // pushed off the bone surfaces near the path, both ends included (relax keeps the first point and the last one where they are, so the path is padded by one point at each end)
        path = relax(U, [path[0], ...path, path[path.length - 1]], r, r, def.id === 'infraorbital-artery' ? [...new Set([...BONES(S), ...SOLIDS(S)])] : BONES(S), {fixed: 1}).slice(1, -1);
        for (let it = 0; it < 8; it++) path = path.map((p, i) => i === 0 || i === path.length - 1 ? p : p.map((v, k) => .5 * v + .25 * (path[i - 1][k] + path[i + 1][k])));   // a little smoothing: the pushing can leave small kinks
        tubes.push(roundTube(path, r, r, SIDES_OF_TUBE));
      }
      out.push({name: `${S.w} ${def.en}`, zh: `${S.zh}${def.zh}`, system: 'arterial', kind: 'artery',
        parent: def.id === 'infraorbital-artery' ? `External carotid artery.${S.s}` : `${S.w} ophthalmic artery`,
        geometry: tubes, cap: 1e9, card: def.card, refs: [], note: NOTE});
    }
  }
  // the terminal part of the ophthalmic artery (eye atlas `ophthalmic-artery-end`): a part of the atlas artery, built and pushed off the bones like the branches;
  // appended after every branch so the ids of the branches stay as they are
  for (const S of SIDES) {
    const name = `${S.w} ophthalmic artery`, host = w.find(name).find(e => e.concept), course = eye.fitted['ophthalmic-artery-end']?.course, r = .6 / 1000;
    if (!host || !course) throw new Error(`orbital-arteries: no ${host ? 'course for the end of the ophthalmic artery (run npm run build:eye)' : name}`);
    const tubes = course.map(piece => {
      let path = shifted(spline(piece.map(p => mirror(p, S.sx))), S, 0, .004);
      path = relax(U, [path[0], ...path, path[path.length - 1]], r, r, BONES(S), {fixed: 1}).slice(1, -1);
      for (let it = 0; it < 8; it++) path = path.map((p, i) => i === 0 || i === path.length - 1 ? p : p.map((v, k) => .5 * v + .25 * (path[i - 1][k] + path[i + 1][k])));
      return roundTube(path, r, r, SIDES_OF_TUBE);
    });
    out.push({name, connector: true, concept: host.concept, system: host.system, kind: 'connector', geometry: tubes, cap: 1e9, parent: name});
  }
  return out;
}
