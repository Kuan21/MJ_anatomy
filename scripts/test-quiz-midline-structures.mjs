// Unpaired structures (the hard palate, the tongue, the epiglottis, the hyoid bone…) are one structure in every quiz bank, never a left and a right one:
// the hard palate once came out as 「左硬顎」 and 「右硬顎」 because its patches lie on the two maxillae and the two palatine bones.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const UNPAIRED = new Set(['hard palate', 'soft palate', 'palate', 'uvula', 'tongue', 'epiglottis', 'nasal septum', 'septal nasal cartilage', 'hyoid bone', 'body of hyoid bone',
  'thyroid cartilage', 'cricoid cartilage', 'trachea', 'esophagus', 'pharynx', 'larynx', 'vomer', 'sphenoid bone', 'ethmoid bone', 'occipital bone', 'frontal bone', 'mandible',
  'sacrum', 'coccyx', 'sternum', 'manubrium', 'prostate', 'urinary bladder', 'uterus', 'rectum', 'anal canal', 'vagina', 'penis', 'clitoris', 'pituitary gland', 'pineal gland',
  'thyroid gland', 'thymus', 'median thyrohyoid ligament', 'median cricothyroid ligament', 'pharyngeal tonsil', 'lingual tonsil', 'crista galli', 'sella turcica', 'foramen magnum']);
const models = new URL('../public/models/', import.meta.url);
let checked = 0;
for (const file of fs.readdirSync(models).filter(f => /^quiz-.*\.json$/.test(f))) {
  const bank = JSON.parse(fs.readFileSync(new URL(file, models), 'utf8'));
  for (const s of bank.structures ?? []) {
    checked++;
    const base = s.name.replace(/^(Left|Right) /, '').toLowerCase();
    assert.ok(!(UNPAIRED.has(base) && /^(Left|Right) /.test(s.name)), `${file}: ${s.name} is an unpaired structure, it must not carry a side`);
  }
}
const hn = JSON.parse(fs.readFileSync(new URL('quiz-head-neck.json', models), 'utf8')).structures;
const palate = hn.filter(s => /hard palate/i.test(s.name));
assert.equal(palate.length, 1, 'the hard palate is one structure');
assert.equal(palate[0].name, 'Hard palate'); assert.equal(palate[0].chinese, '硬顎'); assert.equal(palate[0].side, 'midline');
assert.ok(palate[0].meshIds.length >= 2, 'the one hard palate is drawn from the pieces on both sides');
console.log(`Unpaired structures: none of ${checked} quiz structures carries a left or right side where the structure is single; the hard palate is one midline structure of ${palate[0].meshIds.length} meshes.`);
