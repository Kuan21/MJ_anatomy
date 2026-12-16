// Peritoneal fossae and pouches of the pelvis named in the exam list (docs/required-structures/pelvis-perineum-genital-list.md), coloured on the surface of the
// organ or wall each one lies over: every mark is a patch cut from that mesh (kind 'region'), never a free-standing model. Male and female sets follow the atlas
// (the female bladder and ureters are separate meshes).
import {surfaceMarks} from '../lib/surface-marks.mjs';

const LIFT = {area: .0005, part: .0007, band: .0009, line: .0011, point: .0013};
const SIDES = [{w: 'Left', zh: '左', sx: 1}, {w: 'Right', zh: '右', sx: -1}];

export default function pelvisPerineumRegions(U) {
  const {out, patch, facing, all, card, box, emit} = surfaceMarks(U, LIFT);
  const sexed = (n, sex) => U.find(`${n} @${sex}`).length ? `${n} @${sex}` : n;
  // ---------- peritoneum of the pelvis, coloured on the organs and walls it covers
  for (const sex of ['male', 'female']) {
    const bl = sexed('Urinary bladder', sex), B = box(bl), hw = (B.hi[0] - B.lo[0]) / 2, bc = (where, role) => card('Urinary bladder', '膀胱', where, role);
    emit(sex, {name: 'Supravesical fossa', zh: '膀胱上窩', system: 'serous', parent: 'Urinary bladder', geometry: patch([bl], all(facing([0, 1, .2], .4), p => p[2] - B.c[2], p => .55 * hw - Math.abs(p[0] - B.c[0])), LIFT.part + (sex === 'female' ? .0013 : 0)),
      card: bc(['The peritoneal hollow above the bladder, between the median and medial umbilical folds (coloured on the upper surface of the bladder under it)', '膀胱上方、臍正中襞與臍內側襞之間的腹膜凹陷（著色於其下的膀胱上面）'], ['Its depth changes as the bladder fills; a site of external supravesical hernia', '深度隨膀胱充盈改變；膀胱上疝的位置'])});
    emit(sex, {name: 'Paravesical fossa', zh: '膀胱旁窩', system: 'serous', parent: 'Urinary bladder', geometry: patch([bl], all((p, n) => n ? (Math.abs(n[0]) - .5) * .01 : .01, p => p[1] - B.c[1] + .1 * B.size), LIFT.part),
      card: bc(['The peritoneal hollow on each side of the bladder, between it and the lateral pelvic wall (coloured on the side of the bladder it borders)', '膀胱兩側、介於膀胱與骨盆側壁之間的腹膜凹陷（著色於其鄰接的膀胱側面）'], ['The obliterated umbilical artery and the ductus deferens or round ligament run in its lateral boundary', '閉鎖的臍動脈與輸精管或子宮圓韌帶行於其外側界'])});
    const ur = SIDES.map(S => sexed(`${S.w} ureter`, sex));
    emit(sex, {name: 'Ureteric fold', zh: '輸尿管褶', system: 'serous', parent: 'Left ureter', geometry: patch(ur, p => B.hi[1] + .035 - p[1], LIFT.part),
      card: card('Ureters (pelvic part)', '輸尿管（盆部）', ['The ridge of peritoneum raised by the ureter as it runs down the lateral pelvic wall to the bladder (coloured on the pelvic part of the ureter under it)', '輸尿管沿骨盆側壁下行至膀胱時頂起的腹膜皺褶（著色於其下的輸尿管盆部）'], ['A guide to the ureter at operation; it bounds the pararectal fossa in front', '手術時辨認輸尿管的標誌；為直腸旁窩的前界'])});
  }
  {
    const re = 'Rectum', R = box(re), top = box('External anal sphincter').hi[1], rhw = (R.hi[0] - R.lo[0]) / 2;
    emit(null, {name: 'Pararectal fossa', zh: '直腸旁窩', system: 'serous', parent: re, geometry: patch([re], all((p, n) => n ? (Math.abs(n[0]) - .55) * .01 : .01, p => p[1] - top - .035, p => R.hi[1] - .008 - p[1]), LIFT.part),
      card: card('Rectum', '直腸', ['The peritoneal hollow on each side of the upper rectum, behind the ureteric fold (coloured on the side of the rectum it borders)', '直腸上段兩側、輸尿管褶後方的腹膜凹陷（著色於其鄰接的直腸側面）'], ['Bounded behind by the sacrogenital fold', '後方以薦生殖褶為界'])});
    // male: the rectovesical pouch between the rectum and the bladder. Only its lowest part is coloured: a band from just below the upper ends of the seminal vesicles
    // (where the peritoneum turns from the back of the bladder onto the front of the rectum) upwards, on the back of the bladder (below its upper surface, which is the
    // supravesical fossa) and on the front of the rectum, within the width of the bladder.
    const bl = 'Urinary bladder @male', B = box(bl), bhw = (B.hi[0] - B.lo[0]) / 2;
    const floor = Math.max(box('Left seminal vesicle').hi[1], box('Right seminal vesicle').hi[1]) - .004, midline = p => .6 * bhw - Math.abs(p[0] - B.c[0]);
    emit('male', {name: 'Rectovesical pouch', zh: '直腸膀胱陷凹', system: 'serous', parent: re, geometry: patch([re, bl], (p, n, o) => o === re
      ? Math.min(facing([0, .3, 1], .3)(p, n), p[1] - floor, floor + .02 - p[1], p[2] - R.c[2], B.lo[2] + .002 - p[2], midline(p))
      : Math.min(facing([0, 0, -1], .5)(p, n), p[1] - floor, floor + .01 - p[1], midline(p)), LIFT.part),
      card: card('Rectum and urinary bladder', '直腸與膀胱', ['The lowest recess of the male peritoneal cavity, between the rectum behind and the bladder in front (coloured low on the facing surfaces of the two organs, not on the top of the bladder)', '男性腹膜腔最低的隱窩，介於後方直腸與前方膀胱之間（著色於兩器官相對表面的最低處，不包括膀胱頂）'], ['Fluid, blood or pus in the pelvis collects here; felt on rectal examination', '盆腔積液、積血或膿液聚集處；直腸指診可觸及'])});
  }
  return out;
}
