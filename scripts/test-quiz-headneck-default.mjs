// 頭 and 頸 ask a default range; the rest of the head-and-neck bank is asked only with 「延伸範圍」 (app/quiz/headneck-default.json).
//   node scripts/test-quiz-headneck-default.mjs   (needs public/models/quiz-head-neck.json: node scripts/prepare-quiz.mjs)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {QUIZ_CATEGORIES, EXTENDED_NOTE, extendedCount, extendedOnly, questionPool, askedAtLevel} = await quizModule('app/quiz/catalogue.ts');
const {viewOfPart, partOf, inDefaultRange} = await quizModule('app/quiz/headneck-part.ts');
const bank = JSON.parse(fs.readFileSync('public/models/quiz-head-neck.json', 'utf8'));
const norm = s => s.toLowerCase().replace(/\b(left|right)\b/g, '').replace(/\s+/g, ' ').trim();
const settings = {section: 'all', side: 'both', systems: [], categories: QUIZ_CATEGORIES.map(c => c.id), scope: 'all', count: 9999};
const byName = new Map(); for (const s of bank.structures) byName.set(norm(s.name), s);

// the flag follows the default list, for every structure
for (const s of bank.structures) assert.equal(!!s.extension, !s.contextOnly && !inDefaultRange(s.name), `${s.name}: extension follows the default range`);
assert.ok(extendedCount(bank) > 150 && extendedCount(bank) < bank.structures.length / 2, `extension structures: ${extendedCount(bank)}`);

// names that stay in the default range: the foramina and canals of the skull, the structures of the mouth and nose, the fossae and the neck landmarks, the muscles and nerves of the list
const keep = ['optic canal', 'superior orbital fissure', 'foramen rotundum', 'foramen ovale', 'foramen spinosum', 'foramen lacerum', 'carotid canal', 'internal acoustic meatus', 'jugular foramen', 'hypoglossal canal', 'foramen magnum',
  'incisive foramen', 'greater palatine foramen', 'lesser palatine foramen', 'choana', 'pterygoid canal', 'stylomastoid foramen', 'petrotympanic fissure', 'inferior orbital fissure', 'anterior ethmoidal foramen',
  'posterior ethmoidal foramen', 'external acoustic meatus', 'piriform aperture', 'supraorbital foramen', 'infraorbital foramen', 'mental foramen', 'mandibular foramen', 'cribriform plate',
  'frontal sinus', 'maxillary sinus', 'semilunar hiatus', 'nasal mucosa', 'superior nasal concha', 'hard palate', 'genioglossus', 'palatoglossus', 'superior pharyngeal constrictor', 'sublingual gland',
  'orbit', 'anterior cranial fossa', 'infratemporal fossa', 'pterygopalatine fossa', 'carotid triangle', 'thyroid notch', 'manubrium', 'styloid process of temporal bone', 'dens', 'mandible',
  'masseter', 'hyoid bone', 'body of hyoid bone', 'greater horn of hyoid bone', 'axis', 'septal nasal cartilage', 'external jugular vein', 'anterior jugular vein', 'facial vein', 'common facial vein', 'angular vein', 'superficial temporal vein', 'maxillary vein', 'retromandibular vein', 'anterior branch of retromandibular vein', 'posterior auricular vein', 'palatine tonsil', 'tubal tonsil', 'pharyngeal tonsil', 'lingual tonsil', 'sympathetic trunk', 'superior cervical ganglion', 'middle cervical ganglion', 'inferior cervical ganglion', 'anterior spinal artery', 'superior trunk of brachial plexus', 'middle trunk of brachial plexus', 'inferior trunk of brachial plexus', 'thyroid cartilage', 'cricoid cartilage', 'arcuate eminence'];
const present = keep.filter(n => byName.has(n) || [...byName.keys()].some(k => k.includes(n)));
assert.ok(present.length > 40, `default names present: ${present.length}`);
for (const n of present) for (const [k, s] of byName) if (k === n || (!byName.has(n) && k.includes(n))) assert.ok(!extendedOnly(s), `${s.name} is in the default range`);
// names that move to 「延伸範圍」
for (const n of ['frontal bone', 'lip', 'tongue', 'upper canine tooth', 'lateral nasal cartilage', 'atlas', 'third cervical vertebra', 'levator scapulae', 'semispinalis capitis', 'c1 spinal nerve', 'greater occipital nerve', 'aryepiglotticus', 'median thyrohyoid ligament', 'mastoid process', 'superior labial vein', 'lingual vein', 'supraorbital vein', 'supratrochlear vein', 'deep facial vein', 'frontal bone'])
  { const s = byName.get(n); assert.ok(s, `${n} is in the bank`); assert.ok(extendedOnly(s), `${n} is asked only with 「延伸範圍」`); }

// the pool: default, with 「延伸範圍」, in the summary scope
for (const part of ['head', 'neck']) {
  const view = viewOfPart(bank, part);
  const base = questionPool(view, settings), full = questionPool(view, {...settings, extended: true}), summary = questionPool(view, {...settings, scope: 'summary'});
  assert.ok(base.length > 100 && full.length > base.length, `${part}: ${base.length} by default, ${full.length} with the extension`);
  assert.ok(base.every(s => !s.extension) && full.some(s => s.extension), `${part}: the extension is asked only when it is switched on`);
  assert.ok(summary.every(s => !s.extension), `${part}: the extension is never in the summary scope`);
  assert.ok(!full.some(s => !askedAtLevel(s, 1)), `${part}: every pooled structure is asked`);
}
assert.ok(EXTENDED_NOTE.head && EXTENDED_NOTE.neck && !/跑考|摘要|共筆|筆記/.test(EXTENDED_NOTE.head + EXTENDED_NOTE.neck), 'the switch is worded neutrally');

// the landmarks of the neck are in the neck range, and the conchae are in two sections
for (const n of ['carotid triangle', 'posterior triangle of the neck', 'submandibular triangle', 'thyroid notch', 'thyroid prominence', 'manubrium']) { const s = byName.get(n); if (s) assert.equal(partOf(s.name, s.sections[0]), 'n', `${n} is in the neck`); }
for (const s of bank.structures) if (/nasal concha$/i.test(s.name)) assert.deepEqual([...s.sections].sort(), ['oral', 'skull'], `${s.name}: skull and mouth-and-nose sections`);
for (const n of ['orbit', 'anterior cranial fossa', 'middle cranial fossa', 'infratemporal fossa', 'pterygopalatine fossa']) { const s = byName.get(n); if (s) assert.equal(s.sections[0], 'skull', `${n} is in the skull section`); }
for (const n of ['hard palate', 'incisive foramen']) { const s = byName.get(n); if (s) assert.equal(s.sections[0], 'oral', `${n} is in the mouth-and-nose section`); }
console.log(`Head / neck default range: ${bank.structures.length - extendedCount(bank)} of ${bank.structures.length} structures by default, ${extendedCount(bank)} with 「延伸範圍」.`);
