// 血流走向動畫的圖邏輯測試：用小型假資料驗證上下游、吻合與斷開處理（不含任何解剖內容判斷）。
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const {buildGraph, planFrom, regionStarts, listGaps} = await quizModule('components/BloodFlow/graph.ts');
const V = (name, kind, upstream, downstream, extra = {}) => ({name, kind, upstream, downstream, connected: true, ...extra});
const data = {version: 1, vessels: [
  V('A', 'artery', [], ['B', 'C']), V('B', 'artery', ['A'], ['D'], {anastomosis: ['C']}), V('C', 'artery', ['A'], [], {anastomosis: ['B']}),
  V('D', 'artery', ['B'], ['E']), V('E', 'vein', ['D'], [])]};
const g = buildGraph(data);
assert.deepEqual(g.problems, [], '正常資料沒有問題');
const p = planFrom(g, 'A');
assert.equal(p.segments.length, 5);
assert.equal(p.segments.find(s => s.vessel === 'D').delay, 2, 'D 比 B 晚一段');
assert.ok(p.segments.find(s => s.vessel === 'B').meet && p.segments.find(s => s.vessel === 'C').meet, '吻合兩邊標匯合');
assert.equal(planFrom(g, 'B').segments.some(s => s.vessel === 'A'), false, '從中途血管開始，不補上游');
assert.equal(planFrom(g, 'A', {kinds: ['vein']}).segments.length, 0, '只顯示靜脈時動脈起點不流動');
assert.equal(planFrom(g, 'A', {maxDepth: 1}).segments.length, 3);
assert.deepEqual(regionStarts(g, ['A', 'B', 'C', 'D']), ['A'], '區域內沒有上游者為起點');
// 斷開：D 與 E 的接口斷開時不得流過去
const broken = structuredClone(data); broken.vessels[3].connected = false; broken.vessels[3].gap = [{side: 'downstream', with: 'E', reason: '接口斷開'}];
const gb = buildGraph(broken); assert.deepEqual(gb.problems, []);
const pb = planFrom(gb, 'A'); assert.equal(pb.segments.some(s => s.vessel === 'E'), false); assert.equal(pb.skipped.length, 1); assert.equal(listGaps(broken).length, 1);
// 資料不一致要被抓到
const bad = structuredClone(data); bad.vessels[0].downstream.push('Z'); bad.vessels[4].upstream = []; 
assert.ok(buildGraph(bad).problems.length >= 2);
console.log('blood-flow graph test passed');
