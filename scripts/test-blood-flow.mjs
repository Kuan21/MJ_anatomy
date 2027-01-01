// Blood-flow animation: centrelines, joints, directions and the play plan, on small made-up vessels (no anatomy is judged here) and on the two meshes the older centreline could not follow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {skeletonOf} from './blood-flow/skeleton.mjs';
import {buildNetwork, dataProblems, variationNotes} from './blood-flow/network.mjs';
import {quizModule} from './quiz-modules.mjs';
const {planFlow, chainsOf, THROUGH_DELAY} = await quizModule('app/blood-flow/plan.ts');

/** Closed tube of radius r along a polyline (metres). */
function tube(id, line, r, sides = 12) {
  const pts = [line[0]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], n = Math.max(1, Math.round(Math.hypot(...b.map((v, k) => v - a[k])) / .002)); for (let j = 1; j <= n; j++) pts.push(a.map((v, k) => v + (b[k] - v) * j / n)); }
  const P = [], I = []; let u = null;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = b.map((v, k) => v - a[k]), l = Math.hypot(...t); for (let k = 0; k < 3; k++) t[k] /= l;
    if (!u) u = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = u.map((v, k) => v - d * t[k]); const m = Math.hypot(...u); u = u.map(v => v / m); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    for (let s = 0; s < sides; s++) { const c = Math.cos(s / sides * 2 * Math.PI) * r, q = Math.sin(s / sides * 2 * Math.PI) * r; P.push(...p.map((v, k) => v + u[k] * c + w[k] * q)); if (i) { const o = (i - 1) * sides + s, n = (i - 1) * sides + (s + 1) % sides; I.push(o, n, o + sides, n, n + sides, o + sides); } } });
  for (const [ring, at] of [[0, pts[0]], [(pts.length - 1) * sides, pts.at(-1)]]) { const c = P.length / 3; P.push(...at); for (let s = 0; s < sides; s++) I.push(c, ring + s, ring + (s + 1) % sides); }
  return {id, positions: Float32Array.from(P), indices: Uint32Array.from(I)};
}
const V = (name, kind, upstream, downstream, extra = {}) => ({name, kind, upstream, downstream, connected: true, ...extra});
const build = (vessels, meshes) => { const data = {version: 1, region: 'test', label: {en: 'Test', zh: '測試'}, ready: false, vessels}; assert.deepEqual(dataProblems(data), []); return buildNetwork(data, n => meshes[n] ? [meshes[n]].flat() : []); };
const at = (net, name, plan) => net.owner.map((v, i) => [v, i]).filter(([v]) => net.vessels[v].name === name).map(([, i]) => ({x: net.nodes[i * 4] / 1e4, y: net.nodes[i * 4 + 1] / 1e4, t: plan.arrival[i], q: plan.phase[i]})).filter(p => Number.isFinite(p.t));

// 1. arteries: trunk (top to bottom), two branches, an arcade fed from both, and a branch that starts 6 mm away from the trunk
const heart = tube('H', [[0, .13, 0], [0, .105, 0]], .006), trunk = tube('T', [[0, .1, 0], [0, 0, 0]], .004), up = tube('U', [[.004, .08, 0], [.05, .08, 0]], .002), low = tube('L', [[.004, .02, 0], [.05, .02, 0]], .002),
  arc = tube('A', [[.05, .078, 0], [.05, .022, 0]], .0015), far = tube('F', [[-.01, .05, 0], [-.05, .05, 0]], .002), beyond = tube('B', [[-.05, .052, 0], [-.05, .09, 0]], .0015);
const art = build([
  V('Trunk', 'artery', ['Heart'], ['Upper', 'Lower', 'Far']), V('Upper', 'artery', ['Trunk'], ['Arcade']), V('Lower', 'artery', ['Trunk'], ['Arcade']), V('Arcade', 'artery', ['Upper', 'Lower'], []),
  V('Far', 'artery', ['Trunk'], ['Beyond']), V('Beyond', 'artery', ['Far'], [])], {Heart: heart, Trunk: trunk, Upper: up, Lower: low, Arcade: arc, Far: far, Beyond: beyond});
assert.equal(art.report.gaps.length, 1); assert.equal(art.report.gaps[0].to, 'Far'); assert.ok(Math.abs(art.report.gaps[0].mm - 6) < 1, 'the open joint is measured');
const whole = planFlow(art.network), t = at(art.network, 'Trunk', whole);
assert.ok(t.every(p => t.every(q => p.y <= q.y || p.t <= q.t)), 'the trunk flows away from the heart');
assert.ok(at(art.network, 'Upper', whole)[0] && at(art.network, 'Lower', whole)[0]);
const stem = at(art.network, 'Far', whole), next = at(art.network, 'Beyond', whole);
assert.ok(stem.length && next.length && stem.every(p => stem.every(q => p.x <= q.x || p.t <= q.t + 1e-6)), 'beyond an open joint a vessel flows in its own lumen, away from its trunk'); assert.ok(Math.min(...stem.map(p => p.t)) > Math.min(...t.map(p => p.t)), 'after the blood has got to the trunk beside it');
{ const net = art.network, open = net.edges.length / 2 - net.open, far = net.vessels.findIndex(v => v.name === 'Far'); assert.equal(net.open, 1); assert.ok(whole.on[open]); assert.ok(!chainsOf(net, whole).some(x => x.points.some((p, i) => i && net.owner[p] !== net.owner[x.points[i - 1]] && [net.owner[p], net.owner[x.points[i - 1]]].includes(far) && net.vessels[net.owner[x.points[i - 1]]].name === 'Trunk')), 'the gap itself is never drawn'); }
const a = at(art.network, 'Arcade', whole).sort((p, q) => p.y - q.y), peak = a.findIndex(p => p.t === Math.max(...a.map(q => q.t)));
assert.ok(peak > 0 && peak < a.length - 1, 'the arcade fills from both ends and the two flows meet in between');
const one = planFlow(art.network, {start: 'Upper'}), lead = at(art.network, 'Trunk', one);
assert.ok(lead.length && Math.min(...lead.map(p => p.y)) > .07, 'a picked branch is led in from its trunk, only as far as the branch'); assert.equal(at(art.network, 'Lower', one).length, 0);
assert.ok(at(art.network, 'Far', planFlow(art.network, {start: 'Far'})).length && at(art.network, 'Beyond', planFlow(art.network, {start: 'Far'})).length, 'picked by itself, a vessel beyond an open joint flows from its own end');
assert.equal(planFlow(art.network, {kind: 'vein'}).vessels.length, 0); assert.equal(planFlow(art.network, {start: 'nobody'}).vessels.length, 0);

// 2. veins: two tributaries into a cava; the portal vein spreads in an organ that passes the blood on to a vein with no joint to it
const vein = build([
  V('Cava', 'vein', ['Left', 'Right', 'Hepatic'], ['Heart']), V('Left', 'vein', [], ['Cava']), V('Right', 'vein', [], ['Cava']), V('Hepatic', 'vein', [], ['Cava']),
  V('Gut', 'vein', [], ['Portal']), V('Portal', 'vein', ['Gut'], [], {distributes: true, through: {organ: {en: 'Liver', zh: '肝'}, to: ['Hepatic']}})],
{Heart: heart, Cava: trunk, Left: tube('l', [[-.05, .02, 0], [-.004, .02, 0]], .002), Right: tube('r', [[.05, .03, 0], [.004, .03, 0]], .002), Hepatic: tube('h', [[.04, .09, 0], [.004, .09, 0]], .002), Gut: tube('g', [[.09, .02, 0], [.09, .05, 0]], .002), Portal: tube('p', [[.09, .05, 0], [.07, .09, 0]], .003)});
assert.equal(vein.report.gaps.length, 0); const vp = planFlow(vein.network), c = at(vein.network, 'Cava', vp);
assert.ok(c.every(p => c.every(q => p.y >= q.y || p.t <= q.t + 1e-6)), 'the cava flows towards the heart');
const L = at(vein.network, 'Left', vp); assert.ok(L.every(p => L.every(q => p.x >= q.x || p.t < q.t)), 'a tributary flows into the cava');
assert.ok(Math.min(...at(vein.network, 'Hepatic', vp).map(p => p.t)) >= Math.max(...at(vein.network, 'Portal', vp).map(p => p.t)) + THROUGH_DELAY - 1e-6, 'the vein behind the organ starts after the portal blood has got there');
assert.ok(planFlow(vein.network, {start: 'Gut'}).vessels.map(i => vein.network.vessels[i].name).join() === 'Cava,Hepatic,Gut,Portal', 'from the gut through the portal vein and the organ to the cava');
// 3. pulses run through every fork and confluence without a jump, always forwards, and the chains draw every flowing edge once
for (const [net, plan] of [[art.network, whole], [art.network, one], [vein.network, vp]]) {
  let n = 0; for (let e = 0; e < plan.on.length; e++) if (plan.on[e]) { if (e < plan.on.length - net.open) n++; const [i, j] = [net.edges[e * 2], net.edges[e * 2 + 1]], w = Math.hypot(...[0, 1, 2].map(k => net.nodes[i * 4 + k] - net.nodes[j * 4 + k])) / 1e4, d = plan.phase[j] - plan.phase[i]; assert.ok(d <= w + 1e-5, 'no pulse overtakes the flow'); assert.ok(plan.arrival[j] <= plan.arrival[i] + w + 1e-5); }
  const chains = chainsOf(net, plan); assert.equal(chains.reduce((s, x) => s + x.points.length - 1, 0), n);
}
// 4. walls that touch away from an end are joined only because the list names the pair, and are reported for a person to look at; wrong data are refused
const crossing = build([V('Trunk', 'artery', ['Heart'], ['Over']), V('Over', 'artery', ['Trunk'], [])], {Heart: heart, Trunk: trunk, Over: tube('o', [[-.03, .05, .0055], [.03, .05, .0055]], .002)});
assert.deepEqual(crossing.report.flank, ['Trunk > Over'], 'a joint at the side is reported');
const apart = build([V('Trunk', 'artery', ['Heart'], ['Over']), V('Over', 'artery', ['Trunk'], [])], {Heart: heart, Trunk: trunk, Over: tube('o', [[-.03, .05, .02], [.03, .05, .02]], .002)});
assert.equal(apart.report.joined, 0); assert.equal(apart.report.gaps.length, 1, 'walls that do not touch are never joined, whatever the list says');
const inside = build([V('Trunk', 'artery', ['Heart'], ['In']), V('In', 'artery', ['Trunk'], [])], {Heart: heart, Trunk: tube('T', [[0, .1, 0], [0, 0, 0]], .009), In: tube('i', [[.001, .05, 0], [.05, .05, 0]], .002)});
assert.equal(inside.report.joined, 1, 'a branch that starts inside the trunk is joined to it');
// one mesh of two separate tubes: each joins the trunk on its own; a tube nothing reaches is listed as a break inside the vessel
const merge = (id, ...m) => { const positions = [], indices = []; for (const x of m) { const at = positions.length / 3; positions.push(...x.positions); indices.push(...[...x.indices].map(i => i + at)); } return {id, positions: Float32Array.from(positions), indices: Uint32Array.from(indices)}; };
const long = tube('T', [[0, .1, 0], [0, 0, 0]], .009), two = x => ({Heart: heart, Trunk: long, Pair: merge('p', tube('', [[.001, .07, 0], [.05, .07, 0]], .002), tube('', [[x, .03, 0], [x + .04, .03, 0]], .002))}), pairOf = [V('Trunk', 'artery', ['Heart'], ['Pair']), V('Pair', 'artery', ['Trunk'], [])];
const pair = build(pairOf, two(.001)); assert.equal(pair.report.unreached.length, 0, 'both tubes of the mesh are fed'); assert.equal(pair.report.gaps.length, 0);
assert.deepEqual(build(pairOf, two(.03)).report.gaps.map(g => [g.from, g.to]), [['Pair', 'Pair']], 'the loose tube is listed, not joined');
// a branch whose mesh takes a stretch of the trunk along leaves the trunk where the trunk begins, not at the far end that touches it as well
const shared = build([V('Trunk', 'artery', ['Heart'], ['Side']), V('Side', 'artery', ['Trunk'], [])], {Heart: heart, Trunk: long, Side: tube('s', [[.002, .085, 0], [.03, .06, 0], [.002, .03, 0]], .002)}), sp = at(shared.network, 'Side', planFlow(shared.network));
assert.ok(sp.reduce((a, b) => (a.t < b.t ? a : b)).y > .075, 'the branch starts at its upper end'); assert.equal(shared.report.gaps.length, 0);
// the short piece that closes the end of a vessel (`<id>-END`) does not decide where the vessel joins while the vessel itself touches
const gather = build([V('Feeder', 'vein', [], ['Conduit']), V('Conduit', 'vein', ['Feeder'], ['Outlet']), V('Outlet', 'vein', ['Conduit'], ['Heart'])], {Heart: heart, Feeder: tube('f', [[.04, 0, 0], [0, 0, 0]], .003), Conduit: tube('c', [[0, 0, 0], [0, .06, 0]], .004),
  Outlet: [tube('o', [[0, .06, 0], [.04, .06, 0]], .003), tube('o-END', [[.001, .02, 0], [.02, .02, 0]], .002)]}), net4 = gather.network;
const climb = []; for (let e = 0; e < net4.edges.length; e += 2) { const [a, b] = [net4.edges[e], net4.edges[e + 1]]; if (net4.vessels[net4.owner[a]].name === 'Conduit' && net4.owner[a] === net4.owner[b]) climb.push(net4.nodes[b * 4 + 1] - net4.nodes[a * 4 + 1]); }
assert.ok(climb.length > 5 && climb.every(d => d > -10), 'the conduit runs one way, to the real outlet');
assert.ok(dataProblems({vessels: [V('A', 'artery', [], ['B']), V('B', 'artery', [], [])]}).length); assert.ok(dataProblems({vessels: [V('A', 'artery', [], ['B']), V('B', 'vein', ['A'], [])]}).length);

// 5. the meshes scripts/lib/leg-centreline.mjs gives up on: the short, wide hepatic portal vein and the posterior division of the left renal artery, cut into pieces
const {atlas, geometry} = loadFullAtlas({streams: []});
for (const [id, name, min] of [['FJ3082', 'Pre-hepatic portal vein', .045], ['FJ3473', 'Posterior division of left renal artery', .04]]) {
  const p = atlas.parts.find(x => x.id === id); assert.equal(p?.name, name); const s = skeletonOf(geometry(p)), length = s.adj.flat().reduce((x, y) => x + y[1], 0) / 2;
  assert.ok(length > min && s.cover > .97 && s.adj.filter(x => x.length === 1).length === 2, `${name}: one line from end to end`);
}
// 6. the overlay: nothing in the scene and no redraw while off, no redraw while paused, one mesh while on, hidden vessels carry no flow, still while a joint is moved
const T = await import('three'), {createFlowOverlay, FLOW_SPEED} = await quizModule('app/blood-flow/overlay.ts');
const scene = new T.Scene(), flow = createFlowOverlay(scene), every = () => true, play = {network: art.network, kind: 'both', playing: true, speed: 1, restart: 0};
assert.equal(flow.update(undefined, .02, every, true, true), false); assert.equal(scene.children.length, 0, 'off: nothing is built');
assert.equal(flow.update(play, .02, every, true, true), true); assert.equal(scene.children.length, 1); const full = flow.stats().triangles; assert.ok(full > 0);
assert.equal(flow.update(play, .02, every, true, false), true, 'playing: every frame is drawn'); const was = flow.stats().run;
const paused = {...play, playing: false}; assert.equal(flow.update(paused, .02, every, true, false), false, 'paused: no frame is asked for'); assert.equal(flow.stats().run, was);
flow.update({...play, speed: 3}, .02, every, true, false); assert.ok(Math.abs(flow.stats().run - was - .02 * 3 * FLOW_SPEED) < 1e-9, 'the speed counts');
flow.update(paused, .02, id => id !== 'U', true, true); assert.ok(flow.stats().triangles < full, 'a hidden vessel carries no flow');
assert.equal(flow.update(play, .02, every, false, false), true); assert.equal(flow.stats().on, false); assert.equal(flow.update(play, .02, every, false, false), false, 'a moved joint: hidden and at rest');
flow.update({...play, restart: 1}, 0, every, true, true); assert.equal(flow.stats().run, 0, 'started again from the source');
// a slow device: told once, then the flow keeps its speed while the picture is drawn less often
{ const clock = performance.now.bind(performance); let t = clock(), told = 0; performance.now = () => t; try {
  const S = new T.Scene(), slow = createFlowOverlay(S), ask = {...play, onSlow: () => told++}, step = (s, ms) => { t += ms; return slow.update(s, ms / 1000, every, true, false); };
  slow.update(ask, 0, every, true, true); for (let i = 0; i < 80; i++) step(ask, 20); assert.equal(told, 0, 'fast enough: nothing changes');
  for (let i = 0; i < 80; i++) step(ask, 120); assert.ok(told >= 1, 'a slow device is noticed');
  const eased = {...play, eased: true}, from = slow.stats().run; let drawn = 0; for (let i = 0; i < 100; i++) if (step(eased, 20)) drawn++;
  assert.ok(drawn < 30, 'an eased flow asks for fewer pictures'); assert.ok(Math.abs(slow.stats().run - from - 2 * FLOW_SPEED) < 1e-6, 'and keeps its speed'); slow.update(undefined, 0, every, true, true);
} finally { performance.now = clock; } }
assert.equal(flow.update(undefined, .02, every, true, false), true); assert.equal(scene.children.length, 0, 'switched off: taken out of the scene');
// names: one spot per vessel in the middle of its way, the greatest first; a name never covers another or leaves the free part of the picture
const {nameSpots, placeNames, nameLeft} = await quizModule('app/blood-flow/names.ts'), artPlan = planFlow(art.network), spots = nameSpots(art.network, chainsOf(art.network, artPlan));
assert.equal(new Set(spots.map(s => s.vessel)).size, spots.length); assert.ok(spots.length > 0 && spots.every((s, i) => !i || spots[i - 1].weight >= s.weight));
const B = (x, y) => ({x, y, w: 50, h: 20}); assert.deepEqual(placeNames([B(10, 10), B(20, 15), B(100, 10), B(-5, 10), B(10, 60)], {x: 0, y: 0, w: 200, h: 200}, 2), [true, false, true, false, false]);
assert.deepEqual(placeNames([B(10, 10), B(100, 10)], {x: 0, y: 0, w: 200, h: 200}, 5, [B(20, 15)]), [false, true], "names keep clear of the panels");
const F = {x: 6, w: 376}; assert.equal(nameLeft(100, 170, F, true), 108); assert.equal(nameLeft(230, 170, F, true), 52, 'a picked name changes sides at the right edge'); assert.equal(nameLeft(200, 250, F, true), 132, 'and moves in when neither side is wide enough'); assert.equal(nameLeft(230, 170, F, false), 238); assert.equal(nameLeft(500, 170, F, true), 508, 'a vessel off the screen stays unnamed');

// 7. every region file on disk is sound, and the switch stays off the page until a region is ready
const dir = new URL('./blood-flow/data/', import.meta.url), files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')) : [];
for (const f of files) assert.deepEqual(dataProblems(JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))), [], f);
// 8. the notes on varying origins reach the information card of the vessel (app/mj-vessel-variation.json is written by build-blood-flow.mjs)
const regions = files.map(f => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))).filter(d => d.ready), notes = variationNotes(regions);
assert.deepEqual(JSON.parse(fs.readFileSync(new URL('../app/mj-vessel-variation.json', import.meta.url), 'utf8')), notes, 'run node scripts/build-blood-flow.mjs');
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
for (const [name, v] of Object.entries(notes)) { const card = structureProfile(name, regions.flatMap(r => r.vessels).find(x => x.name === name || x.copies?.includes(name)).kind === 'vein' ? 'venous' : 'arterial'); assert.ok(card.facts.some(f => f.labelZh === '變異' && f.valueZh === v.zh), `${name}: no variation on its card`); }
console.log(`Blood flow OK: joints, directions, meeting flows and plans; ${files.length} region files.`);
