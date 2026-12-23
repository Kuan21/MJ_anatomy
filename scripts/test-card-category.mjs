// Information cards: the category line under the structure name is English first, Chinese second (「Nerve｜神經」), for every system.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const {structureProfile, systemEn} = await quizModule('app/mj-structure-info.ts');
const systems = Object.keys(systemEn);
for (const system of systems) {
  const card = structureProfile('Test structure', system);
  assert.match(card.category, /^[A-Za-z][A-Za-z ]*｜[^A-Za-z]/, `${system}: ${card.category}`);
}
// the examples of the regression report: a nerve, the left kidney, the common tendinous ring
for (const [name, system] of [['Common tendinous ring', 'sensory'], ['Left kidney', 'urinary'], ['Superior vena cava', 'venous']]) assert.match(structureProfile(name, system).category, /^[A-Za-z]/, name);
console.log(`card categories passed: ${systems.length} systems, English first`);
