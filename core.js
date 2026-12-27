/* 會記通 MeetingNote HK — 本機核心邏輯（無網絡、無追蹤） */
(function (root) {
  'use strict';
  var DECISION_RE = /(決定|決議|通過|同意|確認採用|落實|拍板|agreed|decided|approved|resolved)/i;
  var ACTION_RE = /(負責|跟進|請|需要|要做|處理|提交|準備|聯絡|安排|完成|action|todo|follow up|please)/i;
  var DATE_RE = /(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}月\d{1,2}日|下星期[一二三四五六日天]?|下週[一二三四五六日天]?|今個星期[一二三四五六日天]?|本週[一二三四五六日天]?|星期[一二三四五六日天]|月底|月尾|明天|聽日|後天|by\s+\d{4}-\d{2}-\d{2})/i;
  var OWNER_RE = /(?:由|請|負責人[:：]?|owner[:：]?)\s*([A-Za-z\u4e00-\u9fff]{2,12}?)(?:負責|跟進|處理|提交|準備|聯絡|安排|完成|，|,|。|\s|$)/i;

  function uid() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function parseTranscript(text) {
    var segments = [], speaker = '講者1';
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var s = line.trim(); if (!s) return;
      s = s.replace(/^\d+\s*$/, ''); if (!s) return;
      if (/-->\s*[\d:,]+/.test(s)) return; // SRT/VTT timestamp line
      s = s.replace(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(?:-->\s*[\d:,]+)?\s*/, '');
      var m = s.match(/^([A-Za-z\u4e00-\u9fff][A-Za-z0-9\u4e00-\u9fff _-]{0,19})[:：]\s*(.+)$/);
      if (m && !/^(https?|時間|日期)$/i.test(m[1])) { speaker = m[1].trim(); s = m[2].trim(); }
      if (s) segments.push({ id: uid(), speaker: speaker, text: s, time: '' });
    });
    return segments;
  }

  function extract(segments) {
    var decisions = [], actions = [];
    (segments || []).forEach(function (seg) {
      var t = seg.text || '';
      if (DECISION_RE.test(t)) decisions.push({ text: t, speaker: seg.speaker });
      else if (ACTION_RE.test(t)) {
        var d = t.match(DATE_RE), o = t.match(OWNER_RE);
        actions.push({ text: t, speaker: seg.speaker, owner: o ? o[1] : '', due: d ? d[1] : '', done: false });
      }
    });
    return { decisions: decisions, actions: actions };
  }

  function searchMeetings(meetings, q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return meetings.slice();
    return meetings.filter(function (m) {
      var hay = [m.title, m.date, (m.attendees || []).join(' '),
        (m.segments || []).map(function (s) { return s.speaker + ' ' + s.text; }).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function toMarkdown(m, labels) {
    labels = labels || {};
    var L = function (k, d) { return labels[k] || d; };
    var ex = extract(m.segments || []);
    var out = ['# ' + (m.title || L('untitled', '未命名會議')), '',
      '- ' + L('date', '日期') + '：' + (m.date || ''),
      '- ' + L('attendees', '出席') + '：' + (m.attendees || []).join('、'), '',
      '## ' + L('decisions', '決議')];
    ex.decisions.forEach(function (d) { out.push('- ' + d.text); });
    if (!ex.decisions.length) out.push('- （' + L('none', '無') + '）');
    out.push('', '## ' + L('actions', '待辦事項'));
    ex.actions.forEach(function (a) {
      out.push('- [' + (a.done ? 'x' : ' ') + '] ' + a.text +
        (a.owner ? '（' + L('owner', '負責') + '：' + a.owner + '）' : '') +
        (a.due ? '（' + L('due', '期限') + '：' + a.due + '）' : ''));
    });
    if (!ex.actions.length) out.push('- （' + L('none', '無') + '）');
    out.push('', '## ' + L('transcript', '逐字稿'));
    (m.segments || []).forEach(function (s) { out.push('- **' + s.speaker + '**：' + s.text); });
    return out.join('\n');
  }

  function actionsCsv(m) {
    var ex = extract(m.segments || []);
    var esc = function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; };
    var rows = [['事項', '負責人', '期限', '完成'].join(',')];
    ex.actions.forEach(function (a) { rows.push([esc(a.text), esc(a.owner), esc(a.due), a.done ? '是' : '否'].join(',')); });
    return '\ufeff' + rows.join('\r\n');
  }

  function stripSecrets(obj) {
    var clone = JSON.parse(JSON.stringify(obj || {}));
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      Object.keys(o).forEach(function (k) {
        if (/key|token|secret|password|api/i.test(k)) delete o[k]; else walk(o[k]);
      });
    })(clone);
    return clone;
  }

  function compareVersion(a, b) {
    var pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
    for (var i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
    return 0;
  }

  function followUpText(m, labels) {
    labels = labels || {};
    var L = function (k, d) { return labels[k] || d; };
    var ex = extract(m.segments || []);
    var out = ['【' + (m.title || L('untitled', '未命名會議')) + '】' + (m.date ? ' ' + m.date : ''),
      L('followIntro', '會議跟進：以下係今次決議同待辦，請各位核對。'), '',
      L('decisions', '決議') + '：'];
    ex.decisions.forEach(function (d) { out.push('・' + d.text); });
    if (!ex.decisions.length) out.push('・（' + L('none', '無') + '）');
    out.push('', L('actions', '待辦事項') + '：');
    var groups = {}, order = [];
    ex.actions.forEach(function (a) {
      var k = a.owner || L('unassigned', '未有負責人（請認領）');
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(a);
    });
    order.forEach(function (k) {
      out.push(k + '：');
      groups[k].forEach(function (a) { out.push('・' + a.text + (a.due ? '（' + L('due', '期限') + '：' + a.due + '）' : '')); });
    });
    if (!ex.actions.length) out.push('・（' + L('none', '無') + '）');
    out.push('', L('followNote', '（本機自動抽取，請人手核對負責人同期限；逐字稿唔包喺呢段訊息入面。）'));
    return out.join('\n');
  }

  function openActions(meetings) {
    var out = [];
    (meetings || []).forEach(function (m) {
      extract(m.segments || []).actions.forEach(function (a) {
        out.push({ meetingId: m.id, title: m.title || '', date: m.date || '',
          text: a.text, owner: a.owner, due: a.due });
      });
    });
    return out;
  }

  var api = { uid: uid, parseTranscript: parseTranscript, extract: extract,
    followUpText: followUpText, openActions: openActions,
    searchMeetings: searchMeetings, toMarkdown: toMarkdown, actionsCsv: actionsCsv,
    stripSecrets: stripSecrets, compareVersion: compareVersion };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MeetingCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
