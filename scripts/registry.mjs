// Work registry: one file per session in docs/registry/, merged into the generated docs/WORK_REGISTRY.md.
//   node scripts/registry.mjs check   validate every docs/registry file (runs in `npm run check`); prints pass/fail and counts only
//   node scripts/registry.mjs sync    rebuild docs/WORK_REGISTRY.md from docs/registry (總管, once a day, in a documents-only PR)
// The sessions are the files actually in docs/registry/ (README.md and names starting with "_" are not sessions), so a new
// session needs only its own file. ORDER is a suggested order for the merged tables; sessions it does not list follow, by name.
// File layout (docs/registry/README.md):
//   ---\nsession: <name>\n---                     the name is the file name
//   ## 狀態            one line: 狀態｜最後活動（UTC, YYYY-MM-DD[ HH:MM]）｜備註
//   ## 工作            the table 工作內容 | 負責工作階段 | 分支／PR | 開始時間 | 狀態; 負責 starts with the session name
//   ## 等使用者決定    lines "- YYYY-MM-DD｜<session>｜事項"
//   ## 附表            optional, free text
// _header.md (top text) and _decided.md (lines "- YYYY-MM-DD[ HH:MM]｜…") are written by 總管 only.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(root, 'docs/registry'), OUT = path.join(root, 'docs/WORK_REGISTRY.md');
export const ORDER = ['總管', '腹部內臟', '生殖＋內臟', '頭頸模型', '頭頸資訊卡', '頭頸骨面標誌', '腹部區域', '示意模型', '血管平順', '效能與版面', '動畫', '核對', '頭頸（眼）', '血管末端'];
export const SECTIONS = ['狀態', '工作', '等使用者決定', '附表'];
const REQUIRED = ['狀態', '工作', '等使用者決定'];
export const HEADER = ['工作內容', '負責工作階段', '分支／PR', '開始時間', '狀態'];
const DATE = /^\d{4}-\d{2}-\d{2}(?:／\d{1,2})?(?: \d{2}:\d{2})?(?:（[^）]*）)?$/;
const DATE_START = /^\d{4}-\d{2}-\d{2}/;
const GENERATED = '<!-- 由 scripts/registry.mjs sync 生成。不要手改這個檔：每個工作階段只改自己的 docs/registry/<工作階段名>.md，總管每日合併。 -->';

const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
const isRow = line => /^\|.*\|\s*$/.test(line.trim());
const isRule = line => /^\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(line.trim());
const trimBlank = lines => { let a = 0, b = lines.length; while (a < b && !lines[a].trim()) a++; while (b > a && !lines[b - 1].trim()) b--; return lines.slice(a, b); };

/** The session names, from the files in docs/registry, in ORDER first and then by name. */
export function sessions(dir = DIR) {
  const names = fs.readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'README.md' && !f.startsWith('_')).map(f => f.slice(0, -3));
  const rank = n => { const i = ORDER.indexOf(n); return i < 0 ? ORDER.length : i; };
  return names.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'zh-Hant'));
}

/** Parse one session file; problems are collected, not thrown, so that `check` can report all of them. */
export function parseSession(text, name) {
  const problems = [], m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) return {problems: ['no front matter'], sections: {}, order: []};
  const meta = Object.fromEntries(m[1].split('\n').map(l => /^([a-z]+):\s*(.*)$/.exec(l.trim())).filter(Boolean).map(k => [k[1], k[2].trim()]));
  if (meta.session !== name) problems.push(`session "${meta.session ?? ''}" is not the file name`);
  const sections = {}, order = [], before = [];
  let current = null;
  for (const line of m[2].split('\n')) {
    const h = /^## (.+?)\s*$/.exec(line);
    if (h) { current = h[1]; if (current in sections) problems.push(`section ${current} twice`); order.push(current); sections[current] = []; continue; }
    (current ? sections[current] : before).push(line);
  }
  if (trimBlank(before).length) problems.push('text before the first section');
  for (const s of order) if (!SECTIONS.includes(s)) problems.push("unknown section");
  for (const s of REQUIRED) if (!(s in sections)) problems.push(`missing section ${s}`);
  const known = order.filter(s => SECTIONS.includes(s));
  if (known.some((s, i) => i && SECTIONS.indexOf(s) < SECTIONS.indexOf(known[i - 1]))) problems.push('sections out of order');
  for (const s of order) sections[s] = trimBlank(sections[s]);

  // 狀態: exactly one line of three fields.
  let status = null;
  const st = sections['狀態'] ?? [];
  if (st.length !== 1) problems.push(`狀態 has ${st.length} lines, not 1`);
  const f = (st[0] ?? '').split('｜').map(x => x.trim());
  if (st.length && (f.length < 3 || !f[0])) problems.push('狀態 is not 狀態｜最後活動｜備註');
  else if (st.length && !DATE.test(f[1])) problems.push('狀態 last-activity is not YYYY-MM-DD[ HH:MM]');
  if (st.length) status = f.length >= 3 ? {state: f[0], time: f[1], note: f.slice(2).join('｜')} : {state: '—', time: '—', note: st.join(' ')};

  // 工作: one table with the shared header; each row has five cells, owner = this session, a start date or "—".
  const rows = [], work = sections['工作'] ?? [];
  if (work.length) {
    if (!isRow(work[0]) || cells(work[0]).join('|') !== HEADER.join('|')) problems.push('工作 table header');
    if (!isRule(work[1] ?? '')) problems.push('工作 table rule');
    for (const line of work.slice(2)) {
      if (!line.trim()) continue;
      if (!isRow(line)) { problems.push('工作 has text outside the table'); continue; }
      const c = cells(line);
      if (c.length !== HEADER.length) { problems.push(`工作 row with ${c.length} cells`); continue; }
      if (!c[1].startsWith(name)) problems.push('工作 row owned by another session');
      if (c[3] !== '—' && !DATE_START.test(c[3])) problems.push('工作 row start is not a date or —');
      rows.push(line.trim());
    }
  }
  // 等使用者決定: "- date｜session｜item".
  const pending = [];
  for (const line of sections['等使用者決定'] ?? []) {
    if (!line.trim()) continue;
    const p = /^- (.+)$/.exec(line.trim())?.[1].split('｜').map(x => x.trim());
    if (!p || p.length < 3 || !DATE.test(p[0]) || !p[1].startsWith(name) || !p[2]) problems.push('等使用者決定 line is not - 日期｜工作階段｜事項');
    pending.push(line.trim());
  }
  const unknown = order.filter(s => !SECTIONS.includes(s)).map(s => [s, sections[s]]);
  return {problems, status, rows, pending, extra: sections['附表'] ?? [], unknown, sections, order};
}

export function parseDecided(text) {
  const lines = trimBlank(text.split('\n')).filter(l => l.trim()), problems = [];
  for (const l of lines) { const p = /^- ([^｜]+)｜(.+)$/.exec(l.trim()); if (!p || !DATE.test(p[1].trim())) problems.push('已決定 line is not - 日期｜事項'); }
  return {lines: lines.map(l => l.trim()), problems};
}

export function load(dir = DIR) {
  const names = sessions(dir), parsed = {};
  for (const n of names) parsed[n] = parseSession(read(path.join(dir, n + '.md')), n);
  const header = read(path.join(dir, '_header.md')), decided = parseDecided(read(path.join(dir, '_decided.md')));
  const headerProblems = /^# \S/.test(header) ? [] : ['_header.md does not start with a "# " title'];
  return {names, parsed, header, decided, headerProblems};
}

const esc = s => s.replace(/\|/g, '\\|');

export function render({names, parsed, header, decided}) {
  const out = [GENERATED, '', trimBlank(header.split('\n')).join('\n'), ''];
  out.push('**各工作階段最後活動時間（時間為 UTC，台灣時間 +8 小時；每個工作階段在自己的 docs/registry 檔案「狀態」一節更新）：**', '',
    '| 工作階段 | 狀態 | 最後活動（UTC） | 備註 |', '| --- | --- | --- | --- |');
  for (const n of names) { const s = parsed[n].status ?? {state: '—', time: '—', note: '—'}; out.push(`| ${n} | ${esc(s.state)} | ${esc(s.time)} | ${esc(s.note) || '—'} |`); }
  out.push('', '**等使用者決定：**（各工作階段把要使用者決定的事寫在自己檔案的「等使用者決定」一節，格式：日期｜工作階段｜事項；已決定的項目由總管移到「已決定」）');
  for (const n of names) out.push(...parsed[n].pending);
  out.push('', '**已決定：**', ...decided.lines, '', `| ${HEADER.join(' | ')} |`, `| ${HEADER.map(() => '---').join(' | ')} |`);
  for (const n of names) out.push(...parsed[n].rows);
  for (const n of names) {
    if (parsed[n].extra.length) out.push('', `## ${n}：附表`, '', ...parsed[n].extra);
    // A section `check` does not accept is still carried over, so that `sync` never drops text.
    for (const [title, lines] of parsed[n].unknown ?? []) out.push('', `## ${n}：${title}`, '', ...lines);
  }
  return out.join('\n') + '\n';
}

const counts = d => ({sessions: d.names.length, rows: d.names.reduce((a, n) => a + d.parsed[n].rows.length, 0),
  pending: d.names.reduce((a, n) => a + d.parsed[n].pending.length, 0), decided: d.decided.lines.length});

function main(cmd) {
  const d = load(), c = counts(d);
  if (cmd === 'check') {
    const bad = [...d.headerProblems.map(p => ['_header', p]), ...d.decided.problems.map(p => ['_decided', p]),
      ...d.names.flatMap(n => d.parsed[n].problems.map(p => [n, p]))];
    if (bad.length) {
      // Only file names and the kind of problem: the registry text itself is not printed.
      for (const [f, p] of bad) console.error(`registry: docs/registry/${f}.md: ${p}`);
      console.error(`registry check FAILED: ${bad.length} problem(s) in ${new Set(bad.map(b => b[0])).size} file(s).`);
      process.exit(1);
    }
    console.log(`registry check passed: ${c.sessions} sessions, ${c.rows} work rows, ${c.pending} pending decisions, ${c.decided} decided.`);
  } else if (cmd === 'sync') {
    const text = render(d), old = fs.existsSync(OUT) ? read(OUT) : '';
    if (text !== old) fs.writeFileSync(OUT, text);
    console.log(`registry sync: ${text === old ? 'unchanged' : 'wrote docs/WORK_REGISTRY.md'} (${c.sessions} sessions, ${c.rows} work rows, ${c.pending} pending decisions, ${c.decided} decided).`);
  } else {
    console.error('usage: node scripts/registry.mjs check|sync');
    process.exit(2);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv[2]);
