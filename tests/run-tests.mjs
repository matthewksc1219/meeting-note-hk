import assert from 'node:assert';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const core = require('../core.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

const segs = core.parseTranscript('陳大文：我哋決定下星期一推出。\n李小玲：請阿明負責準備文件，星期五前提交。\n陳大文：同意，李小玲跟進場地。');
ok(segs.length === 3, 'parse 3');
ok(segs[0].speaker === '陳大文' && segs[1].speaker === '李小玲', 'speakers');
const srt = core.parseTranscript('1\n00:00:01,000 --> 00:00:03,000\n主席：通過預算。');
ok(srt.length === 1 && srt[0].speaker === '主席', 'srt parse');
const ex = core.extract(segs);
ok(ex.decisions.length >= 2, 'decisions');
ok(ex.actions.length >= 1, 'actions');
ok(ex.actions[0].due.includes('星期五'), 'due extracted: ' + JSON.stringify(ex.actions));
const m = { title: '測試會議', date: '2026-12-19', attendees: ['陳大文'], segments: segs, apiKey: 'x' };
ok(core.toMarkdown(m).includes('## 決議'), 'markdown');
ok(core.actionsCsv(m).includes('負責人'), 'csv');
ok(!('apiKey' in core.stripSecrets(m)), 'strip secrets');
ok(core.searchMeetings([m], '推出').length === 1, 'search hit');
ok(core.searchMeetings([m], '不存在xyz').length === 0, 'search miss');
ok(core.compareVersion('1.1.0', '1.0.0') > 0 && core.compareVersion('1.0.0', '1.0.0') === 0, 'version compare');

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const s of ['viewport-fit=cover', 'overflow-x:hidden', 'font-size:16px', 'zh-HK', 'version.json',
  '稍後 7 日', '跳過此版', '冇廣告版、免費、任何人都可以用', '最多 5 個', 'zh-Hans', "value=\"en\"",
  'MediaRecorder', 'SpeechRecognition', 'whisper', 'safe-area-inset-bottom'])
  ok(html.toLowerCase().includes(s.toLowerCase()), 'html contains ' + s);
ok(!/sk-[A-Za-z0-9]{20,}/.test(html), 'no api key in html');
ok(!/adSlot|adClose|applyAd|adDemo|adsense/i.test(html), 'ad-free: no ad slot/close/logic in code');
const v = JSON.parse(fs.readFileSync(new URL('../version.json', import.meta.url), 'utf8'));
ok(v.version === '1.1.0' && v.notes['zh-Hant'] && v.notes.en, 'version.json trilingual');
const fu = core.followUpText(m);
ok(fu.includes('阿明：') && fu.includes('期限'), 'follow-up grouped by owner with due');
ok(!fu.includes('逐字稿：') && fu.includes('唔包喺呢段訊息'), 'follow-up excludes transcript');
const fu2 = core.followUpText({ title: '空會', date: '', segments: [] });
ok(fu2.includes('（無）'), 'follow-up empty gentle');
const oa = core.openActions([m, { id: 'x2', title: '第二會', date: '2026-12-20', segments: core.parseTranscript('主席：需要安排場地。') }]);
ok(oa.length >= 2 && oa.some(a => a.title === '第二會' && !a.owner), 'open actions across meetings');
ok(core.openActions([]).length === 0, 'open actions empty');
for (const s of ['followBtn', 'openActionList', 'copyFollow', 'openActions', '未有負責人（請認領）', 'No owner yet'])
  ok(html.includes(s), 'html follow-up ' + s);
console.log(`MeetingNoteHK tests: ${n}/${n} passed`);
