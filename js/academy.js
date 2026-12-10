/* BCB Partners Academy: shared helpers for every page (5-day program, progress, header, search, page start). */
(function(){
"use strict";
var L = window.ACAD_LESSONS || [], BY = {};
L.forEach(function(x){ BY[x.id] = x; });
var REQ = window.FP_REQUIRED || [];
/* program numbers, worked out from the catalog (Nov 9: 54 lessons, 58 practice tasks) */
var PT = window.ACAD_PTASKS || {};
var NL = REQ.length, NT = ['d1', 'd2', 'd3', 'd4'].reduce(function(a, d){ return a + (PT[d] || []).length; }, 0);
var OWN = Math.ceil(NT * 0.85), COACH = Math.ceil(NT * 0.9), MAXH = NT - OWN;
var DAYS = [
  { id: 'd1', num: '1', name: 'Basics and intake', tasks: 13, checks: 35,
    summary: 'Clean customer records, then taking calls and web requests and booking them as clean jobs.',
    start: ['How the 5 days work: Days 1 to 4 teach the work, Day 5 reviews it and unlocks the certificate.', 'How each day is graded, and what the certificate needs.', 'Where to get help: Hint, the SOP Library, the help videos and your trainer.'] },
  { id: 'd2', num: '2', name: 'Intake follow-up, scheduling and dispatch', tasks: 13, checks: 27,
    summary: 'Closing the gaps after booking, then putting jobs on the calendar, keeping the board right all day, and closing each job out.',
    start: ['Your Day 1 grade, and any hints or slips.', 'Recap: a clean customer record, and a call booked as a clean job.', 'Today: finishing intake, then scheduling, dispatch and closing jobs out.'] },
  { id: 'd3', num: '3', name: 'Invoicing, payments and estimates', tasks: 15, checks: 45,
    summary: 'Billing every finished job, recording every payment, chasing what is owed, and taking every estimate from the visit to won, lost or invoiced.',
    start: ['Your Day 2 grade, and any hints or slips.', 'Recap: keeping the dispatch board right and closing a job out.', 'Today: invoices, payments, unpaid balances, and estimates from the visit to the invoice.'] },
  { id: 'd4', num: '4', name: 'Accounts, payroll prep and compliance', tasks: 13, checks: 39,
    summary: 'Billing property managers and commercial accounts, asking for reviews, keeping FieldPulse and QuickBooks matched, reading job profit, getting hours ready for payroll, logins, and the compliance checks.',
    start: ['Your Day 3 grade, and any hints or slips.', 'Recap: billing every finished job and following every estimate.', 'Today: commercial billing, QuickBooks matching, job profit, hours for payroll, logins and compliance.'] },
  { id: 'd5', num: '5', name: 'Review and certification',
    summary: 'Take the final review check, fix your weak spots, get your practice result to Ready and write your reflection. The certificate unlocks once all ' + NL + ' lessons are done, practice is Ready and your trainer approves.',
    start: ['Your Day 4 grade, and all four day grades side by side.', 'What the final check covers, and what a Ready practice result needs.', 'Today: the final check, your weak spots, the reflection and the certificate.'] }
];
var XTRA = { id: 'x', num: '+', name: 'Owner reporting', tasks: 6, checks: 18,
  summary: 'Giving the owner clear numbers without them having to ask. Extra lessons. They do not count toward the certificate.' };
if(window.ACAD_DAYS_TEXT) DAYS.forEach(function(d){ Object.assign(d, window.ACAD_DAYS_TEXT[d.id] || {}); });
if(window.ACAD_XTRA_TEXT) Object.assign(XTRA, window.ACAD_XTRA_TEXT);
/* Nov 19 (HCP go-live): a training with no certification yet (window.ACAD_NOCERT) gets Day 5 and help text without the final check, reflection or certificate */
var NOCERT = !!window.ACAD_NOCERT;
if(NOCERT){
  DAYS[0].start = ['How the 5 days work: Days 1 to 4 teach the work, Day 5 reviews it.', 'How each day is graded.', DAYS[0].start[2]];
  Object.assign(DAYS[4], { name: 'Review',
    summary: 'Fix your weak spots and get your practice result to Ready. Your OM Certification opens from this page on the day your trainer sets.',
    start: ['Your Day 4 grade, and all four day grades side by side.', 'What a Ready practice result needs.', 'Today: your weak spots and your practice result.'] });
  XTRA.summary = 'Giving the owner clear numbers without them having to ask. Extra lessons.';
}
/* Dec 10 (ServiceTitan): a track with no practice tasks (NT is 0). Hands-on lessons have their Knowledge check in the practice copy; the rest are talked through with the trainer,
   so Day 5 and the grade text leave out practice tasks, slips and the practice result. FieldPulse and Housecall Pro have tasks, so nothing changes there. */
var NOPRAC = NT === 0;
if(NOPRAC){
  Object.assign(DAYS[4], { name: 'Review',
    summary: 'Go back over any lesson or check question you missed, and redo any hands-on Knowledge check in the practice copy.',
    start: ['Your Day 4 grade, and all four day grades side by side.', 'Your weak spots.', 'Today: go back over the lessons you need.'] });
}
DAYS.forEach(function(d){ if(d.id === 'd5') return; d.tasks = (PT[d.id] || []).length; d.checks = L.filter(function(x){ return x.day === d.id; }).reduce(function(a, x){ return a + (x.nq || 0); }, 0); });
XTRA.tasks = (PT.x || []).length; XTRA.checks = L.filter(function(x){ return x.day === 'x'; }).reduce(function(a, x){ return a + (x.nq || 0); }, 0);

function dayName(d){ return d === 'x' ? 'Extra' : 'Day ' + String(d).slice(1); }
function modShort(m){ return m === 'f' ? 'Foundations' : 'Module ' + m.slice(1); }
function where(x){ return dayName(x.day) + ' · ' + modShort(x.mod) + ', lesson ' + x.n; }
function href(x){ return x.page + '#' + x.id; }

/* lesson_events rows -> per lesson {open, walk, check, practice, read, min, last, score, total, hints} */
function progress(rows){
  var P = {};
  (rows || []).forEach(function(r){
    var x = P[r.lesson_id] = P[r.lesson_id] || { min: 0, last: '' };
    x.open = true;
    if(r.part !== 'open'){ x[r.part] = true; }
    if(r.part === 'check'){ x.score = r.score; x.total = r.total; }
    if(r.part === 'practice' && r.hints != null) x.hints = r.hints;
    /* a Hint in the knowledge check is saved the moment it is clicked (an "open" row with hints) */
    if(r.part === 'open' && +r.hints > 0 && r.total == null && (x.hAt == null || (r.created_at || '') < x.hAt)) x.hAt = r.created_at || '';
    /* knowledge check record for the trainer: every Hint click, every try left unfinished, every finish */
    if(r.part === 'open' && r.total == null && +r.hints > 0) x.kcHints = (x.kcHints || 0) + 1;
    if(r.part === 'open' && r.total != null){ x.kcLeft = (x.kcLeft || 0) + 1; if(+r.hints > 0) x.hAtLeft = (x.hAtLeft == null || (r.created_at || '') < x.hAtLeft) ? (r.created_at || '') : x.hAtLeft; }
    if(r.part === 'practice') x.kcTries = (x.kcTries || 0) + 1;
    /* first finished try of the knowledge check */
    if(r.part === 'practice' && (x.pAt == null || (r.created_at || '') < x.pAt)){ x.pAt = r.created_at || ''; x.hints1 = +r.hints || 0; }
    x.min = Math.max(x.min, +r.minutes || 0);
    if((r.created_at || '') > x.last) x.last = r.created_at || '';
  });
  /* the knowledge check needed a hint if the first finished try used one, or a hint was clicked before it was first finished */
  Object.keys(P).forEach(function(k){ var x = P[k];
    x.hinted = (x.hints1 || 0) > 0 || (x.hAt != null && x.pAt != null && x.hAt <= x.pAt) || (x.hAtLeft != null && x.pAt != null && x.hAtLeft <= x.pAt); });
  return P;
}
function isDone(P, id){ var x = P[id] || {}; return !!(x.walk && x.check && x.practice); }
function summary(P){
  var done = REQ.filter(function(id){ return isDone(P, id); }).length;
  var chk = REQ.filter(function(id){ return P[id] && P[id].check; }).length;
  var extra = L.filter(function(x){ return x.day === 'x' && isDone(P, x.id); }).length;
  var sops = Object.keys(P).filter(function(k){ return k.indexOf('sop-') === 0 && P[k].read; }).length;
  var min = Object.keys(P).reduce(function(a, k){ return a + (P[k].min || 0); }, 0);
  var last = Object.keys(P).reduce(function(a, k){ return P[k].last > a ? P[k].last : a; }, '');
  var next = L.filter(function(x){ return !isDone(P, x.id); })[0] || null;   /* 5-day order, Owner reporting last */
  var nextReq = L.filter(function(x){ return x.day !== 'x' && !isDone(P, x.id); })[0] || null;
  var curDay = nextReq ? nextReq.day : 'd5';
  return { done: done, chk: chk, extra: extra, sops: sops, min: min, last: last, next: next, nextReq: nextReq, curDay: curDay };
}
/* one line on what happened in a lesson's knowledge check, for My progress and Team progress */
function kcText(x){
  x = x || {}; var parts = [];
  if(x.kcHints) parts.push(x.kcHints + (x.kcHints === 1 ? ' hint' : ' hints'));
  if(x.kcLeft) parts.push('started over ' + x.kcLeft + (x.kcLeft === 1 ? ' time' : ' times'));
  if(x.kcTries > 1) parts.push('finished ' + x.kcTries + ' times');
  return parts.join(', ');
}
function fmtMin(m){ m = Math.round(m || 0); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; }
function fmtDay(iso){ if(!iso) return '-'; try{ return new Intl.DateTimeFormat('en-US', { timeZone: (window.FP_CONFIG || {}).TIME_ZONE || 'Etc/GMT+4', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)); }catch(e){ return String(iso).slice(0, 10); } }
function fmtTime(iso){ return iso ? window.FPTrack.fmtTime(iso) : '-'; }

/* practice result shown everywhere: from the saved practice row */
/* the result is worked out again from the saved counts, so a result saved under an older task count is not shown as Ready */
function pracResult(pr){
  if(NOPRAC) return 'Inside each lesson';
  if(!pr) return 'Not started';
  var done = +pr.done || 0, own = +pr.own || 0, serious = +pr.serious || 0;
  if(done >= NT && own >= OWN && serious === 0) return 'Ready';
  if(done >= COACH && serious <= 1) return 'Ready with coaching';
  return 'Not ready yet';
}
function pracText(pr){
  if(NOPRAC) return 'Inside each lesson';
  if(!pr) return 'Not started';
  return pracResult(pr) + ' · ' + pr.done + ' of ' + NT;
}

/* Day grade (Days 1 to 4), worked out the same way for everyone from what is already saved:
   the 3 lesson parts, hints on the first try of each knowledge check, the day's practice tasks (on your own or with a hint)
   and serious slips in that day's practice. The certificate rule does not change: it still uses the totals. */
var GRADE_RULE = { hints: 2 };
var GRADE_TEXT = 'Pass = every lesson and practice task of the day done, at most 2 knowledge checks needed a hint before they were first finished, at most 2 practice tasks needed a hint, and no serious slips. ' +
  'Pass with coaching = all done and no serious slips, but more hints than that. Redo = a serious slip in that day\'s practice: start that day over in Practice tasks. ' +
  'The certificate still looks at the totals: all ' + NL + ' lessons and a Ready practice result (at most ' + MAXH + ' practice tasks with a hint across Days 1 to 4, no serious slips).';
if(NOCERT) GRADE_TEXT = GRADE_TEXT.slice(0, GRADE_TEXT.indexOf(' The certificate still'));
if(NOPRAC) GRADE_TEXT = 'Pass = every lesson of the day done: the walk-through or steps, the check questions, and the knowledge check (on your own in the practice copy for hands-on lessons, talked through with your trainer for the rest).';
var GRADE_COLOR = { 'Pass': 'var(--ok)', 'Pass with coaching': 'var(--warn)', 'Redo': 'var(--red)', 'In progress': 'var(--paper)', 'Not started': 'var(--faint)' };
function dayGrade(P, pr, d){
  var les = L.filter(function(x){ return x.day === d; });
  var ids = (window.ACAD_PTASKS || {})[d] || [];
  var data = (pr && pr.data && typeof pr.data === 'object') ? pr.data : {}, tasks = (data.tasks && typeof data.tasks === 'object') ? data.tasks : {};
  var sl = (data.slips && Array.isArray(data.slips[String(d).slice(1)])) ? data.slips[String(d).slice(1)] : [];
  var lesDone = les.filter(function(x){ return isDone(P, x.id); }).length;
  var kc = les.filter(function(x){ return P[x.id] && P[x.id].practice; });
  var kcHint = kc.filter(function(x){ return P[x.id].hinted; }).length;
  var tDone = ids.filter(function(id){ return tasks[id] === 's' || tasks[id] === 'h'; }).length;
  var tHint = ids.filter(function(id){ return tasks[id] === 'h'; }).length;
  var serious = sl.filter(function(x){ return x && x.s; }).length;
  var started = les.some(function(x){ return P[x.id]; }) || tDone > 0 || sl.length > 0;
  var g = !started ? 'Not started' : serious ? 'Redo' : (lesDone < les.length || tDone < ids.length) ? 'In progress'
    : (kcHint <= GRADE_RULE.hints && tHint <= GRADE_RULE.hints) ? 'Pass' : 'Pass with coaching';
  var dd = DAYS.filter(function(x){ return x.id === d; })[0] || {};
  return { d: d, day: dayName(d), name: dd.name || '', grade: g, color: GRADE_COLOR[g],
    les: lesDone + ' of ' + les.length, kc: kc.length + ' done · ' + kcHint + ' with a hint',
    tasks: NOPRAC ? 'None yet' : tDone + ' of ' + ids.length + ' · ' + tHint + ' with a hint', serious: serious,
    n: { lesDone: lesDone, les: les.length, kc: kc.length, kcHint: kcHint, tDone: tDone, tasks: ids.length, tHint: tHint, serious: serious } };
}
function grades(P, pr){ return ['d1', 'd2', 'd3', 'd4'].map(function(d){ return dayGrade(P, pr, d); }); }

/* the day plan: a 15-minute start-of-day check with the trainer, then self-paced work */
function agenda(d, P, pr){
  var D = DAYS.filter(function(x){ return x.id === d; })[0]; if(!D) return [];
  var start = { when: 'Start of day', t: 'Start-of-day check', who: 'With your trainer · 15 min', d: D.start || [] };
  if(d === 'd5' && NOCERT) return [start,
    { when: 'Then', t: NOPRAC ? 'Review' : 'Review and practice', who: 'On your own', d: ['The steps below, in order.'] },
    { when: 'End of day', t: 'Results 1:1', who: 'With your trainer', d: [NOPRAC ? 'Your trainer goes over your four day grades.' : 'Your trainer goes over your four day grades and your practice result.'] }];
  if(d === 'd5') return [start,
    { when: 'Then', t: 'Final check, review, practice and reflection', who: 'On your own', d: ['The five steps below, in order.'] },
    { when: 'End of day', t: 'Results 1:1', who: 'With your trainer', d: ['Your trainer goes over your four day grades, your final check and your reflection.'] }];
  var nL = L.filter(function(x){ return x.day === d; }).length, G = dayGrade(P || {}, pr, d);
  /* Dec 10: a track with no practice tasks (ServiceTitan) skips the practice row */
  return [start,
    { when: 'Then', t: nL + ' lessons · ' + D.checks + ' check questions', who: 'On your own', d: [NOPRAC ? 'Each lesson: the walk-through in the practice copy (hands-on lessons) or the steps, its check questions (retry as often as you need), then the knowledge check: on your own in the practice copy for hands-on lessons, talked through with your trainer for the rest.' : 'Each lesson: the walk-through, its check questions (retry as often as you need), then the knowledge check on your own.', 'Help videos and articles are inside each lesson.'] },
    D.tasks ? { when: 'Then', t: D.tasks + ' practice tasks', who: 'On your own', d: ['The same work again in the practice copy of ' + (window.ACAD_FSM || 'FieldPulse') + ', with no orange boxes.'] } : null,
    NOPRAC ? { when: 'Then', t: 'Knowledge check talk-through', who: 'With your trainer', d: ['For today\'s lessons that aren\'t hands-on, talk through the scenario at the end of each one, then mark it done together.'] } : null,
    { when: 'End of day', t: 'Your day grade: ' + G.grade, who: 'On your own', d: ['See it on My progress. Your trainer sees it too and goes over it at the next start-of-day check.'], color: G.color }].filter(Boolean);
}

/* the header: who is signed in, admin links, sign out */
function hdr(me){
  var nm = (me && (me.full_name || me.email)) || '';
  var ini = nm.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(function(w){ return w[0].toUpperCase(); }).join('') || '?';
  return { name: nm, ini: ini, admin: !!(me && me.role === 'admin'), demo: !window.FPTrack.live,
    signOut: function(){ window.FPTrack.signOut().then(function(){ location.href = (window.ACAD_TRACK ? '../' : '') + (window.FP_CONFIG && window.FP_CONFIG.SIGNIN || 'index.html'); }); return false; } };
}

/* header search over lessons, SOPs and help videos (same scoring as the mockup) */
function search(c){
  var raw = (c.state && c.state.sq) || '', q = raw.trim().toLowerCase();
  var stem = function(w){ return w.replace(/ies$/, 'y').replace(/(ing|es|s|e)$/, ''); };
  var words = q.split(/[^a-z0-9]+/).filter(function(w){ return w.length > 1; }).map(stem);
  var set = function(v){ c.setState({ sq: v }); };
  var base = { sq: raw, setSq: function(e){ set(e.target.value); }, clearSq: function(){ set(''); }, sOpen: false, sNone: false, sGroups: [], sCount: '' };
  if(!words.length) return base;
  var hit = (window.ACAD_IX || []).map(function(r){
    var tw = r.t.toLowerCase().split(/[^a-z0-9]+/).map(stem), sc = 0;
    for(var i = 0; i < words.length; i++){ var w = words[i];
      if(tw.some(function(x){ return x.indexOf(w) === 0; })) sc += 10; else if(r.kw.indexOf(w) >= 0) sc += 2; else return null; }
    return { r: r, sc: sc };
  }).filter(Boolean).sort(function(a, b){ return b.sc - a.sc; });
  var G = [['l', 'Lessons', 5], ['a', 'SOP Library articles', 4], ['v', 'Help center videos', 3]];
  var sGroups = G.map(function(g){
    var all = hit.filter(function(h){ return h.r.k === g[0]; });
    return { name: g[1], n: all.length, items: all.slice(0, g[2]).map(function(h){ return { t: h.r.t, sub: h.r.sub, href: h.r.href, target: g[0] === 'v' ? '_blank' : '_self', open: function(){ if(h.r.k === 'a' && /^library\.html/.test(location.pathname.split('/').pop() || '')) setTimeout(function(){ set(''); }, 0); } }; }) };
  }).filter(function(g){ return g.n; });
  return Object.assign(base, { sOpen: true, sNone: !sGroups.length, sGroups: sGroups, sCount: hit.length + (hit.length === 1 ? ' result' : ' results') + ' for "' + raw.trim() + '"' });
}

/* start a page: sign-in check, load its data, then mount the template */
async function start(Component, opts, load){
  opts = opts || {};
  var app = document.getElementById('app');
  app.innerHTML = '<p class="loading">Loading...</p>';
  var me = null;
  if(opts.auth !== 'none'){ me = await window.FPTrack.page({ admin: opts.auth === 'admin' }); if(!me) return; }
  else { try{ me = await window.FPTrack.init(); }catch(e){ me = null; } }
  var data = null;
  try{ data = load ? await load(me) : null; }
  catch(e){ console.error(e); app.innerHTML = '<p class="loading">Couldn\'t load your progress. Check your internet and reload the page.</p>'; return; }
  app.innerHTML = '';
  window.DC.mount(app, document.getElementById('tpl').textContent, Component, { me: me, data: data });
}

/* next lesson in 5-day order (used by the lesson pages' "Next lesson" button) */
window.ACAD_NEXT = function(id){
  var i = -1; for(var k = 0; k < L.length; k++) if(L[k].id === id) i = k;
  var nx = i >= 0 ? L[i + 1] : null;
  if(!nx) return null;
  if(BY[id].day !== 'x' && nx.day === 'x') return null;   /* Day 4 ends the counted lessons */
  return nx.id;
};
window.ACAD_GO = function(id){ var x = BY[id]; if(x) location.href = href(x); };

window.ACAD = { L: L, BY: BY, DAYS: DAYS, XTRA: XTRA, REQ: REQ, dayName: dayName, modShort: modShort, where: where, href: href,
  progress: progress, isDone: isDone, summary: summary, NL: NL, NT: NT, OWN: OWN, COACH: COACH, MAXH: MAXH, dayGrade: dayGrade, grades: grades, kcText: kcText, agenda: agenda, GRADE_TEXT: GRADE_TEXT, GRADE_COLOR: GRADE_COLOR, fmtMin: fmtMin, fmtDay: fmtDay, fmtTime: fmtTime, pracText: pracText, pracResult: pracResult,
  hdr: hdr, search: search, start: start };
})();
