/* ServiceTitan Academy walk-throughs (orange boxes) and Knowledge checks, run inside the ServiceTitan practice copy (../st-practice/).
   Dec 10 2026: the hands-on lessons of Days 1 to 4. Each lesson: setup(h) loads its starting point (so a skipped lesson never leaves the
   practice copy empty), steps for the walk-through, and kcSetup/kcSteps/kcCheck for the Knowledge check: a different situation, on your own.
   Step: t (title), do (what to do), at (where the orange box goes), done(X) (true once done; also true once a later result exists, so nobody gets stuck).
   X: X.S practice data, X.H the practice copy (X.H.ui = what's on screen), X.route(), seen(X, re), X.base (data at the start). All data is made up. */
(function(){
var low = function(s){ return String(s == null ? "" : s).toLowerCase().trim(); };
var custN = function(X, n){ return X.S.customers.filter(function(c){ return low(c.name) === low(n); }); };
var custI = function(X, id){ return X.S.customers.filter(function(c){ return c.id === id; })[0]; };
var UI = function(X){ return (X.H && X.H.ui) || {}; };
var B = function(X){ return UI(X).booking || null; };
var BJ = function(X){ var b = B(X); return (b && b.job) || {}; };
var log = function(X, a, f){ return (X.S.log || []).some(function(l){ return l.a === a && (!f || f(l)); }); };
var logIdx = function(X, a){ var L = X.S.log || []; for(var i = 0; i < L.length; i++) if(L[i].a === a) return i; return -1; };
var jobs = function(X, f){ return X.S.jobs.filter(function(j){ return X.base.jobs.indexOf(j.id) < 0 && (!f || f(j)); }); };
var jobI = function(X, id){ return X.S.jobs.filter(function(j){ return j.id === id; })[0]; };
var callI = function(X, id){ return X.S.calls.filter(function(c){ return c.id === id; })[0]; };
var val = function(X, f){ var el = X.doc && X.doc.querySelector('[data-f="' + f + '"]'); return el ? (el.type === "checkbox" ? el.checked : el.value) : ""; };
var seen = function(X, re){ return X.seen(re) || log(X, "view", function(l){ return re.test(l.r); }); };

/* ---------- setup helpers (the practice copy is reset before each start) ---------- */
function addCall(h, o){ h.state.calls.push(Object.assign({ kind: "incoming", campaign: "Google Ads", who: "", secs: 42 }, o)); }
function L(id, street, zip, extra){ return Object.assign({ id: id, name: "", street: street, unit: "", city: "Riverside, CA", zip: zip, tags: [], note: "", contact: "" }, extra || {}); }
function addCust(h, id, name, phone, locs, extra){ if(h.state.customers.some(function(c){ return c.id === id; })) return;
  h.state.customers.push(Object.assign({ id: id, name: name, type: "Residential", phone: phone, email: "", dns: false, balance: 0, notes: "", locations: locs }, extra || {})); }
function addMaya(h){ addCust(h, "c-maya", "Maya Torres", "(555) 214-0187", [L("l-maya", "418 Birch Lane", "92501")], { email: "maya.torres@example.com" }); }
function addJob(h, o){ var n = h.state.nextJob++; var j = { id: "j" + n, num: n, customerId: o.c, locationId: o.l, type: o.type, bu: o.bu || "Plumbing - Service", campaign: o.campaign || "Google Ads", priority: "Normal", summary: o.summary || "", po: o.po || "", tags: [],
  appts: [{ day: o.day, win: o.win, tech: o.tech || "", status: o.status || "Scheduled" }], status: o.status || "Scheduled", holdReason: "", cancelReason: "", notes: [], notifs: [] }; h.state.jobs.push(j); return j; }
function manual(h, c, l){ h.ui.booking = { manual: true, s: {}, job: { day: "Mon", priority: "Normal", conf: true }, c: c, l: l }; }
function saved(h){ h.save(); }
/* later in the day: the 8 to 10 jobs are done and the 10 to 12 jobs are being worked (Carlos is still at Harbor Landing, so Mr. Nguyen waits) */
/* Until noon Carlos is still at Harbor Landing, so Mr. Nguyen waits. From 12:50 PM Carlos is at Mr. Nguyen's and Danny is running over at Mrs. Walsh's. */
function later(h, clock){ h.state.clock = clock; var pm = /PM/.test(clock) && !/^Monday 12:[0-4]/.test(clock);
  var st = pm ? { j1001: "Done", j1002: "Done", j1004: "Done", j1005: "Working", j1008: "Done", j1009: "Working" } : { j1001: "Done", j1002: "Working", j1004: "Working", j1005: "Scheduled", j1008: "Done", j1009: "Working" };
  h.state.jobs.forEach(function(j){ if(st[j.id]){ j.status = st[j.id]; j.appts[0].status = st[j.id]; } }); }

/* ---------- step builders ---------- */
var nav = function(id, name){ return { t: "Open " + name, do: "Click <b>" + name + "</b> in the left menu.", at: '[data-nav="' + id + '"]', done: function(X){ return X.route().indexOf(id) === 0 || seen(X, new RegExp("^" + id)); } }; };
var answer = function(id, who, then){ return { t: "Answer the call", do: "Click the incoming call card" + (who ? " (" + who + ")" : "") + " under <b>Calls</b>. Greet with the company name and your name.", at: '[data-act="answer"][data-id="' + id + '"]',
  done: function(X){ var c = callI(X, id); return !!c && (c.status === "answered" || !!c.done) || (then ? then(X) : false); } }; };
var search = function(how, then){ return { t: "Search first", do: how || "The caller's number is already in <b>Phone</b>. Click <b>Search</b>.", at: '[data-act="search"]', done: function(X){ return log(X, "search") || (then ? then(X) : false); } }; };
var pick = function(cid, lid, name, then){ return { t: "Pick the right location", do: "In the results, click <b>Select</b> on <b>" + name + "</b>.", at: '[data-act="pick"][data-c="' + cid + '"]' + (lid ? '[data-l="' + lid + '"]' : "") + ', [data-act="unpick"]',
  done: function(X){ var b = B(X); return (!!b && b.c === cid && (!lid || b.l === lid)) || (then ? then(X) : false); } }; };
var jobFields = function(type, bu, extra, then){ return { t: "Fill in the job", do: "Pick Job Type <b>" + type + "</b> and Business Unit <b>" + bu + "</b>. " + (extra || "Write the problem in the caller's words in <b>Summary</b>."), at: '[data-f="booking.job.type"]',
  done: function(X){ var j = BJ(X); return (j.type === type && j.bu === bu && !!String(j.summary || "").trim()) || (then ? then(X) : false); } }; };
var avail = function(win, day, then){ return { t: "Get Availability", do: "Click <b>Get Availability</b> (next to Arrival Window) and pick <b>" + win + "</b>" + (day ? " on " + day : "") + ".", at: '[data-act="slot"][data-w], [data-act="avail"]',
  done: function(X){ var j = BJ(X); return !!j.win || (then ? then(X) : false); } }; };
var book = function(check){ return { t: "Book the job", do: "Leave <b>Send booking confirmation</b> ticked and click <b>Book job</b>. Then close the call: the window, the on-the-way text, the $79 dispatch fee.", at: '[data-act="book"]', done: function(X){ return jobs(X, check).length > 0; } }; };

/* ---------- the lessons ---------- */
var G = {};

/* F-1: a new caller */
var mayaNew = function(X){ return custN(X, "Maya Torres").length > 0; };
G["tf-1"] = { start: "calls", setup: function(h){ addCall(h, { id: "k-maya", phone: "(555) 214-0187" }); saved(h); },
  steps: [answer("k-maya", "", mayaNew), search(null, mayaNew),
    { t: "No match: New Customer", do: "<b>No customers found.</b> Ask for her name and the address where the work is, then click <b>&#8853; New Customer</b>.", at: '[data-act="newcust"]', done: function(X){ return !!UI(X).drawer || mayaNew(X); } },
    { t: "Type what Maya told you", do: "Customer Name <b>Maya Torres</b>, keep <b>Residential</b>. Street <b>418 Birch Lane</b>, City <b>Riverside</b> (State is already CA), ZIP <b>92501</b>. Her mobile number is already filled.", at: '[data-f="nc.name"]',
      done: function(X){ var d = UI(X).nc || {}; return (low(d.name) === "maya torres" && /418 birch/i.test(d.street || "") && !!d.city && /92501/.test(d.zip || "")) || mayaNew(X); } },
    { t: "Create Customer", do: "Click <b>Create Customer</b>. Her address becomes the service location.", at: '[data-act="nccreate"]', done: mayaNew }],
  kcSetup: function(h){ addCall(h, { id: "k-tom", phone: "(555) 301-4410" }); saved(h); },
  kcSteps: [answer("k-tom", "", function(X){ return custN(X, "Tom Baker").length > 0; }), search(null, function(X){ return custN(X, "Tom Baker").length > 0; }),
    { t: "Create him", do: "No match, so New Customer with his details.", at: '[data-act="newcust"]', done: function(X){ return X.S.customers.length > X.base.cust; } }],
  kcCheck: function(X){ var c = custN(X, "Tom Baker"), l = c[0] && c[0].locations[0] || {};
    return [[logIdx(X, "search") >= 0 && logIdx(X, "search") < logIdx(X, "create"), "Searched before creating him"], [c.length === 1, "One Tom Baker (no duplicate)"],
      [/26 mesa/i.test(l.street || "") && /92507/.test(l.zip || ""), "Address 26 Mesa Way, 92507"], [!!c[0] && c[0].type === "Residential", "Customer Type Residential"]]; } };

/* F-2: second location under the same customer */
var hasLoc = function(X, re){ var a = custI(X, "c-ana"); return !!a && a.locations.some(function(l){ return re.test(l.street); }); };
G["tf-2"] = { start: "calls", setup: function(h){ var a = h.state.customers.filter(function(c){ return c.id === "c-ana"; })[0]; a.locations = a.locations.filter(function(l){ return l.id !== "l-ana2"; });
    h.state.jobs = h.state.jobs.filter(function(j){ return j.id !== "j1012"; }); addCall(h, { id: "k-ana2", phone: "(555) 214-0330", who: "Ana Kowalski", campaign: "Repeat Customer" }); saved(h); },
  steps: [answer("k-ana2", "Ana Kowalski", function(X){ return hasLoc(X, /77 elm/i); }), search("Her number is in <b>Phone</b>. Click <b>Search</b>.", function(X){ return hasLoc(X, /77 elm/i); }),
    { t: "Pick Ana", do: "She's in the results. Ana pays for the rental, so it goes under her. Click her name, <b>Ana Kowalski</b>. (Clicked Select by mistake? Click Change, then Search again.)", at: ['[data-act="selc"][data-c="c-ana"]', '[data-act="unpick"]', '[data-act="search"]'], done: function(X){ return (B(X) || {}).selC === "c-ana" || hasLoc(X, /77 elm/i); } },
    { t: "+ New Location", do: "With Ana picked, <b>+ New Customer</b> turns into <b>+ New Location</b>. Click it.", at: ['[data-act="newloc"]', '[data-act="selc"][data-c="c-ana"]'], done: function(X){ return !!UI(X).nlOpen || hasLoc(X, /77 elm/i); } },
    { t: "Type the rental", do: "Location Name <b>Elm St rental</b>, Street <b>77 Elm Street</b>, City <b>Riverside, CA</b>, ZIP <b>92504</b>, and the tenant as the on-site contact.", at: '[data-f="nl.street"]',
      done: function(X){ var a = UI(X).nl || {}; return (/77 elm/i.test(a.street || "") && !!a.city && /92504/.test(a.zip || "")) || hasLoc(X, /77 elm/i); } },
    { t: "Create Location", do: "Click <b>Create Location</b>. It's picked for the booking, so her job goes on the rental, not her home.", at: '[data-act="nlcreate"]', done: function(X){ return hasLoc(X, /77 elm/i); } }],
  kcSetup: function(h){ addCall(h, { id: "k-ana3", phone: "(555) 214-0330", who: "Ana Kowalski", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [{ t: "Add 9 Pine Road under Ana", do: "Answer, find Ana, add the new location under her.", at: '[data-act="answer"]', done: function(X){ return hasLoc(X, /9 pine/i) || X.S.customers.length > X.base.cust; } }],
  kcCheck: function(X){ var a = custI(X, "c-ana"), l = a && a.locations.filter(function(l){ return /9 pine/i.test(l.street); })[0];
    return [[!!l, "9 Pine Road added to Ana's record"], [!!l && /92501/.test(l.zip), "ZIP 92501"], [X.S.customers.length === X.base.cust, "No new customer made"]]; } };

/* F-3: tag the location */
var mayaLoc = function(X){ var c = custI(X, "c-maya"); return c ? c.locations[0] : {}; };
var tagged = function(X){ var l = mayaLoc(X); return !!l.tags && l.tags.indexOf("Dog") >= 0 && l.tags.indexOf("Gate Code") >= 0; };
G["tf-3"] = { start: "calls", setup: function(h){ addMaya(h); saved(h); },
  steps: [nav("customers", "Customers"),
    { t: "Open Maya's record", do: "Click <b>Maya Torres</b>.", at: '[data-go="customer/c-maya"]', done: function(X){ return X.route() === "customer/c-maya" || tagged(X); } },
    { t: "Open her location", do: "Tags go on the location. In <b>Locations</b>, click <b>Maya Torres</b> (418 Birch Lane).", at: '[data-go="location/l-maya"]', done: function(X){ return X.route() === "location/l-maya" || tagged(X); } },
    { t: "Edit the location's tags", do: "In <b>Location Details</b> on the right, click the &#9998; next to <b>Tags</b>.", at: ['[data-act="tagedit"]', '[data-go="location/l-maya"]'], done: function(X){ return !!UI(X).te || tagged(X); } },
    { t: "Pick Dog and Gate Code", do: "Tick <b>Dog</b> and <b>Gate Code</b> from your company's list. Then click <b>Save</b>.", at: ['[data-tag="Dog"]', '[data-act="tagedit"]', '[data-go="location/l-maya"]'], done: tagged },
    { t: "Put the code in a note", do: "Tags say there IS a code. The code itself goes in a note: click <b>+ Add Note</b>, type <b>Side gate code 4417</b>, then click <b>Save note</b>.", at: ['[data-f="ln.text"]', '[data-act="addnote"]', '[data-go="location/l-maya"]'], done: function(X){ return /4417/.test(mayaLoc(X).note || ""); } }],
  kcSetup: function(h){ saved(h); },
  kcSteps: [{ t: "Note on 77 Elm Street", do: "Open Ana's 77 Elm Street location and add a note there.", at: '[data-nav="customers"]', done: function(X){ return log(X, "note") || log(X, "tags"); } }],
  kcCheck: function(X){ var a = custI(X, "c-ana"), l2 = a && a.locations.filter(function(l){ return l.id === "l-ana2"; })[0], l1 = a && a.locations.filter(function(l){ return l.id === "l-ana1"; })[0];
    return [[!!l2 && /dryer/i.test(l2.note), "Shutoff note on the 77 Elm Street location"], [!l1 || !/dryer/i.test(l1.note), "Not put on her home by mistake"]]; } };

/* F-4: the campaign, with phones outside ServiceTitan */
G["tf-4"] = { start: "calls", setup: function(h){ addMaya(h); saved(h); },
  steps: [{ t: "Start a manual job", do: "This time the shop's phones are outside ServiceTitan, so nothing rings here. Click <b>&#8853; Manual job</b>.", at: '[data-act="manual"]', done: function(X){ return log(X, "manual"); } },
    { t: "Search her number", do: "Type <b>(555) 214-0187</b> in <b>Phone</b> and click <b>Search</b>.", at: '[data-f="booking.s.phone"]', done: function(X){ return log(X, "search", function(l){ return l.hits > 0; }) || (B(X) || {}).c === "c-maya"; } },
    pick("c-maya", "l-maya", "Maya Torres"),
    { t: "Ask, then set the campaign", do: "Ask \"How did you hear about us?\" She says a Google ad. Set <b>Marketing Campaign</b> to <b>Google Ads</b>. Nothing fills it in for you on an outside phone.", at: '[data-f="booking.job.campaign"]', done: function(X){ return BJ(X).campaign === "Google Ads" || jobs(X, function(j){ return j.campaign === "Google Ads"; }).length > 0; } }],
  kcSetup: function(h){ saved(h); },
  kcSteps: [{ t: "Mr. Kim, truck campaign", do: "Manual job, find Mr. Kim, set the campaign.", at: '[data-act="manual"]', done: function(X){ var b = B(X) || {}; return (!!b.c && !!(b.job || {}).campaign) || jobs(X).length > 0 || X.S.customers.length > X.base.cust; } }],
  kcCheck: function(X){ var b = B(X) || {}, j = jobs(X, function(j){ return j.customerId === "c-kim"; })[0];
    return [[log(X, "manual"), "Started with Manual job"], [b.c === "c-kim" || !!j, "Found Mr. Kim's record (no new customer)"], [((b.job || {}).campaign || (j || {}).campaign) === "Truck / Vehicle", "Campaign Truck / Vehicle"], [X.S.customers.length === X.base.cust, "No duplicate made"]]; } };

/* F-5: job type and business unit */
G["tf-5"] = { start: "calls", setup: function(h){ addMaya(h); manual(h, "c-maya", "l-maya"); saved(h); },
  steps: [{ t: "Job Type", do: "Maya is on the booking screen. Pick Job Type <b>Water Heater - Leak</b>. It sets the visit length and the skills needed.", at: '[data-f="booking.job.type"]', done: function(X){ return BJ(X).type === "Water Heater - Leak"; } },
    { t: "Business Unit", do: "Pick <b>Plumbing - Service</b>. It decides where the money shows on the owner's reports.", at: '[data-f="booking.job.bu"]', done: function(X){ return BJ(X).bu === "Plumbing - Service"; } },
    { t: "Priority and summary", do: "Leave <b>Priority</b> on Normal. In <b>Summary</b> type her words: <b>leaking from the bottom, water on the garage floor</b>.", at: '[data-f="booking.job.summary"]', done: function(X){ return /leak/i.test(BJ(X).summary || ""); } }],
  kcSetup: function(h){ manual(h, "c-kim", "l-kim"); saved(h); },
  kcSteps: [{ t: "Mr. Kim's AC", do: "Fill in the job for Mr. Kim.", at: '[data-f="booking.job.type"]', done: function(X){ var j = BJ(X); return !!j.type && !!j.bu && String(j.summary || "").trim().length >= 8; } }],
  kcCheck: function(X){ var j = BJ(X); return [[j.type === "AC - Not Cooling", "Job Type AC - Not Cooling"], [j.bu === "HVAC - Service", "Business Unit HVAC - Service"], [(j.priority || "Normal") === "Normal", "Priority Normal"], [/warm|\bair\b|\bac\b|blow/i.test(j.summary || ""), "Summary in his words (warm air)"]]; } };

/* F-8: merge a duplicate */
var anaDupGone = function(X){ return !custI(X, "c-ana2") && !!custI(X, "c-ana"); };
var elmCount = function(X){ var a = custI(X, "c-ana"); return a ? a.locations.filter(function(l){ return /77 elm/i.test(l.street); }).length : 0; };
G["tf-8"] = { start: "calls", setup: function(h){ addCust(h, "c-ana2", "Ana Kowalski", "(555) 214-0330", [L("l-ana2b", "77 Elm Street", "92504")]); saved(h); },
  steps: [{ t: "Open Merge Customers", do: "Click the <b>&#9881;</b> (Settings) at the top right. Merge Customers is under Tools.", at: '[data-go="tools"]', done: function(X){ return X.route() === "tools" || anaDupGone(X); } },
    { t: "Customer to Keep", do: "Pick the older record: <b>Ana Kowalski</b>, the one at <b>12 Oak Court</b>.", at: '[data-f="mg.keep"]', done: function(X){ return val(X, "mg.keep") === "c-ana" || anaDupGone(X); } },
    { t: "Customer to Remove", do: "Pick the duplicate: <b>Ana Kowalski</b>, the one at <b>77 Elm Street</b>. Same phone, so it's the same person.", at: '[data-f="mg.rem"]', done: function(X){ return val(X, "mg.rem") === "c-ana2" || anaDupGone(X); } },
    { t: "Merge", do: "Click <b>Merge</b>.", at: '[data-act="merge"]', done: anaDupGone },
    { t: "Two Elm Street locations now", do: "Click <b>Merge Locations</b> under Tools on the left. Customer <b>Ana Kowalski</b>, keep the first 77 Elm Street, remove the second. Click <b>Merge Locations</b>.", at: ['[data-f="ml.c"]', '[data-act="tool"][data-v="ml"]'], done: function(X){ return anaDupGone(X) && elmCount(X) === 1; } }],
  kcSetup: function(h){ addCust(h, "c-dale2", "Dale Whitcomb", "(555) 214-0148", [L("l-dale2", "31 Quarry Road", "92505")]); saved(h); },
  kcSteps: [{ t: "Merge Dale", do: "Merge the duplicate Dale into the older record, then his two Quarry Road locations.", at: '[data-go="tools"]', done: function(X){ return X.S.merged.some(function(m){ return !m.loc; }) && log(X, "mergeloc"); } }],
  kcCheck: function(X){ var d = custI(X, "c-dale"); return [[!!d, "Kept the older Dale (with his notes and balance)"], [!custI(X, "c-dale2"), "Duplicate removed"], [!!d && d.locations.filter(function(l){ return /quarry/i.test(l.street); }).length === 1, "One Quarry Road location"]]; } };

/* M1-1: book Maya's job on the same call */
var mayaJob = function(j){ return j.customerId === "c-maya"; };
G["tm1-1"] = { start: "calls", setup: function(h){ addMaya(h); addCall(h, { id: "k-maya", phone: "(555) 214-0187", who: "Maya Torres" }); saved(h); },
  steps: [answer("k-maya", "Maya Torres"), search("Her number is in <b>Phone</b>. Click <b>Search</b>: she's in the system now."), pick("c-maya", "l-maya", "Maya Torres, 418 Birch Lane", function(X){ return jobs(X, mayaJob).length > 0; }),
    jobFields("Water Heater - Leak", "Plumbing - Service", "Check <b>Marketing Campaign</b> says Google Ads (from the tracking line). Summary: <b>leaking from the bottom</b>.", function(X){ return jobs(X, mayaJob).length > 0; }),
    avail("12 to 2 PM", "today", function(X){ return jobs(X, mayaJob).length > 0; }), book(mayaJob)],
  kcSetup: function(h){ addCust(h, "c-hug", "Mr. Hughes", "(555) 214-0515", [L("l-hug", "54 Poplar St", "92504")]); addCall(h, { id: "k-hug", phone: "(555) 214-0515", who: "Mr. Hughes", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [answer("k-hug", "Mr. Hughes", function(X){ return jobs(X).length > 0; }), book()],
  kcCheck: function(X){ var j = jobs(X, function(j){ return j.customerId === "c-hug"; })[0] || {}, a = (j.appts || [])[0] || {};
    return [[!!j.id && X.S.customers.length === X.base.cust, "Job booked on Mr. Hughes's existing record"], [/^Water Heater/.test(j.type || ""), "Water heater job type"], [j.bu === "Plumbing - Service", "Business Unit Plumbing - Service"], [a.day === "Mon" && a.win === "12-2", "Today's next open window, 12 to 2 PM"], [!!j.fromCall, "Booked from the call card"]]; } };

/* M1-2: a repeat customer, the right location */
var anaHome = function(j){ return j.customerId === "c-ana" && j.locationId === "l-ana1"; };
G["tm1-2"] = { start: "calls", setup: function(h){ addCall(h, { id: "k-ana", phone: "(555) 214-0330", who: "Ana Kowalski", campaign: "Repeat Customer" }); saved(h); },
  steps: [answer("k-ana", "Ana Kowalski"), search(), pick("c-ana", "l-ana1", "Ana Kowalski, 12 Oak Court (her home, not the rental)", function(X){ return jobs(X, anaHome).length > 0; }),
    jobFields("Faucet - Drip", "Plumbing - Service", "Summary: <b>kitchen faucet dripping</b>.", function(X){ return jobs(X, anaHome).length > 0; }),
    avail("the first open window", "", function(X){ return jobs(X, anaHome).length > 0; }), book(anaHome)],
  kcSetup: function(h){ addMaya(h); addJob(h, { c: "c-maya", l: "l-maya", type: "Water Heater - Install", bu: "Plumbing - Install", day: "Mon7", win: "8-10", tech: "mike", status: "Done" });
    addCall(h, { id: "k-maya2", phone: "(555) 214-0187", who: "Maya Torres", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [answer("k-maya2", "Maya Torres", function(X){ return jobs(X).length > 0; }), book()],
  kcCheck: function(X){ var j = jobs(X, function(j){ return j.customerId === "c-maya"; })[0] || {}, a = (j.appts || [])[0] || {};
    return [[!!j.id, "Callback booked on Maya's record"], [a.day === "Mon" && a.win === "12-2", "Booked today, in Mike's open window (12 to 2 PM)"], [a.tech === "mike", "Mike, the tech who was there last"]]; } };

/* M1-3: a commercial customer */
var hl = function(X){ return custN(X, "Harbor Landing Apartments")[0]; };
var hlJob = function(j){ return j.po === "4471" && /^c-n/.test(j.customerId); };
G["tm1-3"] = { start: "calls", setup: function(h){ h.state.customers = h.state.customers.filter(function(c){ return c.id !== "c-hla"; }); h.state.jobs = h.state.jobs.filter(function(j){ return j.customerId !== "c-hla"; });
    addCall(h, { id: "k-hl", phone: "(555) 214-0700" }); saved(h); },
  steps: [answer("k-hl", "", function(X){ return !!hl(X); }), search("Type <b>Harbor Landing</b> in <b>Name</b> and click <b>Search</b>.", function(X){ return !!hl(X); }),
    { t: "New Customer", do: "No match. Click <b>&#8853; New Customer</b>.", at: '[data-act="newcust"]', done: function(X){ return !!UI(X).drawer || !!hl(X); } },
    { t: "Commercial, billing address", do: "Name <b>Harbor Landing Apartments</b>, click <b>Commercial</b>. Billing: <b>100 Harbor Way</b>, <b>Riverside, CA</b>, <b>92506</b>.", at: '[data-f="nc.name"]',
      done: function(X){ var d = UI(X).nc || {}; return (/harbor landing/i.test(d.name || "") && d.type === "Commercial" && /100 harbor/i.test(d.street || "")) || !!hl(X); } },
    { t: "The property is somewhere else", do: "Untick <b>Service Location is the same as Customer Billing Address</b>. Service location: <b>500 Harbor Way</b>, Apt/Unit/Suite <b>7C</b>, ZIP <b>92506</b>. Then <b>Create Customer</b>.", at: '[data-f="nc.same"]',
      done: function(X){ var c = hl(X); return !!c && c.locations.some(function(l){ return /500 harbor/i.test(l.street) && /7c/i.test(l.unit); }); } },
    jobFields("Leak - Under Sink", "Plumbing - Service", "Customer PO # <b>4471</b>. Summary: <b>Unit 7C, leak under the sink</b>.", function(X){ return jobs(X, hlJob).length > 0; }),
    { t: "PO number", do: "Type <b>4471</b> in <b>Customer PO #</b>, so the invoice carries it.", at: '[data-f="booking.job.po"]', done: function(X){ return BJ(X).po === "4471" || jobs(X, hlJob).length > 0; } },
    avail("the first open window", "", function(X){ return jobs(X, hlJob).length > 0; }), book(hlJob)],
  kcSetup: function(h){ addCall(h, { id: "k-hl2", phone: "(555) 214-0700", who: "Harbor Landing Apartments", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [{ t: "Building B, Unit 2A", do: "Add the new location under Harbor Landing, then book with PO 4480.", at: '[data-act="answer"]', done: function(X){ return jobs(X).length > 0; } }],
  kcCheck: function(X){ var c = custI(X, "c-hla"), l = c && c.locations.filter(function(l){ return /520 harbor/i.test(l.street) && /2a/i.test(l.unit); })[0], j = jobs(X, function(j){ return j.po === "4480"; })[0];
    return [[X.S.customers.length === X.base.cust, "No new customer: Harbor Landing kept as one"], [!!l, "Location 520 Harbor Way, Unit 2A added"], [!!j && !!l && j.locationId === l.id, "Job booked on the Building B location"], [!!j, "PO 4480 on the job"]]; } };

/* M1-4: Do Not Service */
G["tm1-4"] = { start: "calls", setup: function(h){ addCall(h, { id: "k-dale", phone: "(555) 214-0148", who: "Dale Whitcomb", campaign: "Repeat Customer" }); saved(h); },
  steps: [answer("k-dale", "Dale Whitcomb"), search(), pick("c-dale", "", "Dale Whitcomb"),
    { t: "Read the record first", do: "See the red <b>Do Not Service</b> and the balance. Click <b>Open customer record</b> and read the notes.", at: '[data-go="customer/c-dale"]', done: function(X){ return seen(X, /^customer\/c-dale/); } },
    { t: "Back to the call", do: "Click <b>Job Booking</b> in the left menu. The call is still open there.", at: '[data-nav="calls"]', done: function(X){ return X.route().indexOf("calls") === 0 && seen(X, /^customer\/c-dale/) || !!UI(X).classify || !!(callI(X, "k-dale") || {}).cls; } },
    { t: "Don't book: close and classify", do: "Tell him you'll pass it to your manager. Click <b>Close and classify</b>. (ServiceTitan won't let you book a Do Not Service customer from here anyway.)", at: ['[data-act="classify"]', '[data-act="answer"][data-id="k-dale"]', '[data-nav="calls"]'], done: function(X){ return !!UI(X).classify || !!(callI(X, "k-dale") || {}).cls; } },
    { t: "Pick the reason", do: "Call reason <b>Unbooked: Do Not Service</b>, then <b>Submit &amp; Close</b>. Then tell your manager.", at: ['[data-f="cl.reason"]', '[data-act="classify"]', '[data-act="answer"][data-id="k-dale"]', '[data-nav="calls"]'], done: function(X){ return (callI(X, "k-dale") || {}).reason === "Do Not Service"; } }],
  kcSetup: function(h){ addCust(h, "c-rick", "Rick Lyle", "(555) 214-0950", [L("l-rick", "8 Alder Ct", "92508")], { dns: true, balance: 380, notes: "Owner: Do Not Service until the September invoice is paid." });
    addCall(h, { id: "k-rick", phone: "(555) 214-0950", who: "Rick Lyle", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [{ t: "Check, then handle the call", do: "Answer, search, read his record, then close and classify.", at: '[data-act="answer"]', done: function(X){ return !!(callI(X, "k-rick") || {}).cls || jobs(X).length > 0; } }],
  kcCheck: function(X){ var c = callI(X, "k-rick") || {}; return [[seen(X, /^customer\/c-rick/), "Opened his record and read it"], [jobs(X, function(j){ return j.customerId === "c-rick"; }).length === 0, "No job booked"], [c.reason === "Do Not Service", "Call classified Unbooked: Do Not Service"]]; } };

/* M1-5: yesterday's missed calls */
function missed(h){ h.state.calls.push({ id: "k-u1", kind: "unbooked", phone: "(555) 214-0920", who: "Paula Greer", when: "Yesterday 4:12 PM", len: "3:05", said: "She asked the price of a water heater swap and said she'd think about it." },
  { id: "k-a1", kind: "abandoned", phone: "(555) 214-0921", who: "", when: "Yesterday 5:40 PM", len: "0:40", said: "Wanted Rocky's Heating. Wrong number." }); }
G["tm1-5"] = { start: "calls", setup: function(h){ missed(h); saved(h); },
  steps: [nav("dash", "Dashboard"),
    { t: "Open the unbooked call", do: "Under <b>CSR METRICS</b>, <b>Agent Scorecards</b>, the <b>Unbooked</b> card is open. Click Paula Greer's call.", at: ['[data-act="openCall"][data-id="k-u1"]', '[data-act="agent"][data-v="Unbooked"]', '[data-nav="dash"]'], done: function(X){ return UI(X).callv === "k-u1" || !!(callI(X, "k-u1") || {}).cls; } },
    { t: "Listen first", do: "Click <b>&#9654; Listen</b> so you know what she wanted before you call back.", at: ['[data-act="listen"]', '[data-act="openCall"][data-id="k-u1"]', '[data-act="agent"][data-v="Unbooked"]', '[data-nav="dash"]'], done: function(X){ return !!(callI(X, "k-u1") || {}).heard; } },
    { t: "Call her back, then record it", do: "Call her back from your phone. She's still deciding. Click <b>I'd like to reclassify the call</b>.", at: ['[data-act="rcopen"]', '[data-act="openCall"][data-id="k-u1"]', '[data-act="agent"][data-v="Unbooked"]', '[data-nav="dash"]'], done: function(X){ return !!UI(X).rcopen || !!(callI(X, "k-u1") || {}).cls; } },
    { t: "Unbooked, price shopper", do: "Pick <b>Unbooked</b>, reason <b>Price shopper</b>, then <b>Update</b>.", at: ['[data-act="rck"][data-v="Unbooked"]', '[data-act="rcopen"]', '[data-act="openCall"][data-id="k-u1"]', '[data-act="agent"][data-v="Unbooked"]', '[data-nav="dash"]'], done: function(X){ var c = callI(X, "k-u1") || {}; return c.cls === "Unbooked" && c.reason === "Price shopper"; } }],
  kcSetup: function(h){ missed(h); saved(h); },
  kcSteps: [{ t: "The abandoned call", do: "Find it under Abandoned, listen, and record it right.", at: '[data-nav="dash"]', done: function(X){ return !!(callI(X, "k-a1") || {}).cls; } }],
  kcCheck: function(X){ var c = callI(X, "k-a1") || {}; return [[!!c.heard, "Listened before deciding"], [c.cls === "Excused" && c.reason === "Wrong number", "Classified Excused: Wrong number"]]; } };

/* M1-6: classify a call that didn't book */
G["tm1-6"] = { start: "calls", setup: function(h){ addCall(h, { id: "k-hrs", phone: "(555) 214-0601", campaign: "Website" }); saved(h); },
  steps: [answer("k-hrs"), { t: "No job: close and classify", do: "She only asks your opening hours. Click <b>Close and classify</b>.", at: '[data-act="classify"]', done: function(X){ return !!UI(X).classify || !!(callI(X, "k-hrs") || {}).cls; } },
    { t: "Excused", do: "Call reason <b>Excused: Hours or info only</b>, then <b>Submit &amp; Close</b>.", at: ['[data-f="cl.reason"]', '[data-act="classify"]', '[data-act="answer"][data-id="k-hrs"]'], done: function(X){ return (callI(X, "k-hrs") || {}).cls === "Excused"; } }],
  kcSetup: function(h){ var j = addJob(h, { c: "c-ana", l: "l-ana1", type: "Faucet - Drip", day: "Tue", win: "10-12", tech: "mike", campaign: "Repeat Customer" });
    h.state.calls.push({ id: "k-a3", kind: "abandoned", phone: "(555) 214-0330", who: "Ana Kowalski", when: "Today 8:15 AM", len: "4:10", said: "Ana booked a kitchen faucet repair for Tuesday (job #" + j.num + ")." }); saved(h); },
  kcSteps: [{ t: "Fix Ana's call", do: "Dashboard, Abandoned, reclassify as Booked with her job.", at: '[data-nav="dash"]', done: function(X){ return !!(callI(X, "k-a3") || {}).cls; } }],
  kcCheck: function(X){ var c = callI(X, "k-a3") || {}, j = jobI(X, c.jobId) || {}; return [[c.cls === "Booked", "Reclassified as Booked"], [j.customerId === "c-ana" && j.type === "Faucet - Drip", "Tied to Ana's faucet job"]]; } };

/* M1-7: a web request and a lead */
var priyaJob = function(j){ return /^c-n/.test(j.customerId) && j.type === "Drain - Clog"; };
var samLead = function(X){ return X.S.leads.filter(function(l){ return /sam chen/i.test(l.name); })[0]; };
G["tm1-7"] = { start: "calls", setup: function(h){ h.state.bookings.push({ id: "bk1", name: "Priya Shah", phone: "(555) 214-0930", street: "61 Linden St", zip: "92507", problem: "Slow kitchen drain, getting worse.", status: "New" });
    addCall(h, { id: "k-sam", phone: "(555) 214-0940", who: "Sam Chen", campaign: "Google Ads" }); saved(h); },
  steps: [nav("bookings", "Bookings"),
    { t: "Book the web request", do: "Priya Shah asked for help online. It isn't a job until you book it. Click her card, then <b>Book job</b>.", at: ['[data-act="bkbook"]', '[data-act="bksel"][data-id="bk1"]'], done: function(X){ return log(X, "bkbook") || jobs(X, priyaJob).length > 0; } },
    search("Her name and phone are filled in. Click <b>Search</b>.", function(X){ return jobs(X, priyaJob).length > 0 || custN(X, "Priya Shah").length > 0; }),
    { t: "Create her", do: "No match. <b>&#8853; New Customer</b>, then add Street <b>61 Linden St</b>, City <b>Riverside, CA</b>, ZIP <b>92507</b> and click <b>Create Customer</b>.", at: '[data-act="newcust"], [data-act="nccreate"]', done: function(X){ return custN(X, "Priya Shah").length > 0; } },
    jobFields("Drain - Clog", "Plumbing - Service", "The summary is filled from her request.", function(X){ return jobs(X, priyaJob).length > 0; }), avail("the first open window", "", function(X){ return jobs(X, priyaJob).length > 0; }), book(priyaJob),
    answer("k-sam", "Sam Chen", function(X){ return !!samLead(X); }),
    { t: "Not ready: save a lead", do: "Sam wants a water heater quote but isn't ready. Click <b>Close and classify</b>.", at: '[data-act="classify"]', done: function(X){ return !!UI(X).classify || !!samLead(X); } },
    { t: "Lead with a follow-up date", do: "Reason <b>Unbooked: Not ready: save as lead</b>, keep the campaign, Name <b>Sam Chen</b>, tick <b>Log a Follow Up</b>, Start Date <b>Thu</b>. Then <b>Submit &amp; Close</b>.", at: '[data-f="cl.reason"]', done: function(X){ var l = samLead(X); return !!l && l.status === "Open"; } }],
  kcSetup: function(h){ addCall(h, { id: "k-grace", phone: "(555) 214-0960", who: "Grace Holt", campaign: "Radio" }); saved(h); },
  kcSteps: [{ t: "Save Grace as a lead", do: "Close and classify as a lead with a follow-up date.", at: '[data-act="answer"]', done: function(X){ return X.S.leads.length > 0 || jobs(X).length > 0 || !!(callI(X, "k-grace") || {}).cls; } }],
  kcCheck: function(X){ var l = X.S.leads.filter(function(l){ return /grace/i.test(l.name); })[0] || {};
    return [[!!l.name, "Saved as a lead"], [l.status === "Open" && !!l.fu, "Follow-up date set (not Dismissed)"], [l.campaign === "Radio", "Campaign kept: Radio"], [jobs(X).length === 0, "No job booked"]]; } };

/* M2-1: check availability before you offer a time */
G["tm2-1"] = { start: "calls", setup: function(h){ addMaya(h); addCall(h, { id: "k-maya", phone: "(555) 214-0187", who: "Maya Torres" }); saved(h); },
  steps: [nav("dispatch", "Daily Dispatch Board"),
    { t: "Read the board", do: "Today is nearly full. Look at Mike's row (scroll the board right for the afternoon): he's free 12 to 2. Carlos is booked then and Danny does HVAC. Then click <b>Job Booking</b>.", at: '[data-nav="calls"]', done: function(X){ return seen(X, /^dispatch/) && X.route().indexOf("calls") === 0; } },
    answer("k-maya", "Maya Torres", function(X){ return jobs(X, mayaJob).length > 0; }), search(null, function(X){ return jobs(X, mayaJob).length > 0; }), pick("c-maya", "l-maya", "Maya Torres", function(X){ return jobs(X, mayaJob).length > 0; }),
    jobFields("Water Heater - Leak", "Plumbing - Service", "Summary: <b>leaking from the bottom</b>. A leaking water heater is a take-it-today call.", function(X){ return jobs(X, mayaJob).length > 0; }),
    avail("12 to 2 PM", "today: the only open plumbing window", function(X){ return jobs(X, mayaJob).length > 0; }),
    book(function(j){ return j.customerId === "c-maya" && j.appts[0].day === "Mon"; })],
  kcSetup: function(h){ addCust(h, "c-pri", "Mrs. Price", "(555) 214-0516", [L("l-pri", "7 Willow Ln", "92503")]); addCust(h, "c-dun", "Mr. Dunn", "(555) 214-0517", [L("l-dun", "90 Aspen Dr", "92507")]);
    addCall(h, { id: "k-pri", phone: "(555) 214-0516", who: "Mrs. Price", campaign: "Repeat Customer" }); addCall(h, { id: "k-dun", phone: "(555) 214-0517", who: "Mr. Dunn", campaign: "Repeat Customer" }); saved(h); },
  kcSteps: [{ t: "Book both", do: "Water heater today, faucet tomorrow.", at: '[data-act="answer"]', done: function(X){ return jobs(X).length >= 2; } }],
  kcCheck: function(X){ var g = jobs(X, function(j){ return j.customerId === "c-pri"; })[0] || {}, b = jobs(X, function(j){ return j.customerId === "c-dun"; })[0] || {}, ga = (g.appts || [])[0] || {}, ba = (b.appts || [])[0] || {};
    return [[/^Water Heater/.test(g.type || ""), "Mrs. Price booked as a water heater job"], [ga.day === "Mon" && ga.win === "12-2", "Water heater gets today's open window"], [/Faucet/.test(b.type || ""), "Mr. Dunn booked as a faucet job"], [!!ba.day && ba.day !== "Mon", "The faucet goes to another day"]]; } };

/* M2-2: assign the tech */
G["tm2-2"] = { start: "calls", setup: function(h){ later(h, "Monday 10:00 AM"); addMaya(h); addJob(h, { c: "c-maya", l: "l-maya", type: "Water Heater - Leak", day: "Mon", win: "12-2", summary: "Leaking from the bottom." }); saved(h); },
  steps: [nav("dispatch", "Daily Dispatch Board"),
    { t: "Open Select Technician", do: "In the <b>Jobs Tray</b> at the bottom, the <b>Unassigned</b> tab shows Maya's job. Click <b>Select Technician</b>.", at: ['[data-act="seltech"]', '[data-act="tray"][data-v="Unassigned"]', '[data-nav="dispatch"]'], done: function(X){ return !!UI(X).st || X.S.jobs.some(function(j){ return j.customerId === "c-maya" && j.appts[0].tech; }); } },
    { t: "Pick Mike", do: "Pick <b>Mike</b>: a plumber, open 12 to 2. Carlos is booked then and Danny has no plumbing skills.", at: ['[data-act="assign"][data-t="mike"]', '[data-act="seltech"]', '[data-act="tray"][data-v="Unassigned"]', '[data-nav="dispatch"]'], done: function(X){ return X.S.jobs.some(function(j){ return j.customerId === "c-maya" && j.appts[0].tech === "mike"; }); } }],
  kcSetup: function(h){ addJob(h, { c: "c-kim", l: "l-kim", type: "AC - Not Cooling", bu: "HVAC - Service", day: "Tue", win: "10-12", summary: "AC blowing warm air." }); saved(h); },
  kcSteps: [{ t: "Assign Mr. Kim's AC job", do: "Jobs Tray, Unassigned, Select Technician.", at: '[data-nav="dispatch"]', done: function(X){ return X.S.jobs.some(function(j){ return j.customerId === "c-kim" && j.type === "AC - Not Cooling" && j.appts[0].tech; }); } }],
  kcCheck: function(X){ var j = X.S.jobs.filter(function(j){ return j.customerId === "c-kim" && j.type === "AC - Not Cooling"; })[0] || { appts: [{}] }; return [[j.appts[0].tech === "danny", "Danny: the tech with HVAC skills, free Tuesday 10 to 12"]]; } };

/* M2-3: hold, then bring it back */
var ng = function(X){ return jobI(X, "j1005") || {}; };
G["tm2-3"] = { start: "dispatch", setup: function(h){ later(h, "Monday 12:50 PM"); saved(h); },
  steps: [{ t: "Open Mr. Nguyen's job", do: "Click Carlos's <b>Disposal &bull; Mr. Nguyen</b> bar.", at: '[data-go="job/j1005"]', done: function(X){ return X.route() === "job/j1005"; } },
    { t: "Job Actions", do: "Click <b>Job Actions</b>.", at: ['[data-act="jamenu"]', '[data-go="job/j1005"]', '[data-nav="dispatch"]'], done: function(X){ return UI(X).menu === "ja" || !!UI(X).jf || ng(X).status === "Hold" || (ng(X).notes || []).length > 0; } },
    { t: "Hold All Appointments", do: "Click <b>Hold All Appointments</b>.", at: ['[data-act="holdform"]', '[data-act="jamenu"]', '[data-go="job/j1005"]', '[data-nav="dispatch"]'], done: function(X){ return UI(X).jf === "hold" || ng(X).status === "Hold" || /Hold removed/.test((ng(X).notes || []).join(" ")); } },
    { t: "Reason and comment", do: "Hold reason <b>Waiting on parts</b>, comment <b>disposal arrives Thursday</b>, then click <b>Hold</b>.", at: ['[data-f="jx.reason"]', '[data-act="holdform"]', '[data-act="jamenu"]', '[data-go="job/j1005"]', '[data-nav="dispatch"]'], done: function(X){ return ng(X).status === "Hold" || /Hold removed/.test((ng(X).notes || []).join(" ")); } },
    { t: "Thursday: the part is in", do: "Click <b>Job Actions</b>, then <b>Remove Hold From All Appointments</b>.", at: ['[data-act="unhold"]', '[data-act="jamenu"]', '[data-act="tray"][data-v="Hold"]', '[data-go="job/j1005"]', '[data-nav="dispatch"]'], done: function(X){ return /Hold removed/.test((ng(X).notes || []).join(" ")); } },
    { t: "Give it a time", do: "Set <b>Thu, Dec 17</b>, <b>12 to 2 PM</b>, <b>Carlos</b> (he's free then), then <b>Save Changes</b>. Then call Mr. Nguyen.", at: ['[data-act="apsave"]', '[data-act="apedit"]', '[data-go="job/j1005"]', '[data-nav="dispatch"]'], done: function(X){ var a = (ng(X).appts || [])[0] || {}; return ng(X).status === "Scheduled" && a.day === "Thu" && a.win === "12-2" && a.tech === "carlos"; } }],
  kcSetup: function(h){ saved(h); },
  kcSteps: [{ t: "Mrs. Diaz's held job", do: "Find it in the Hold tab, remove the hold, give it a time.", at: '[data-nav="dispatch"]', done: function(X){ var j = jobI(X, "j1014") || {}, a = (j.appts || [])[0] || {}; return j.status === "Scheduled" && !!a.day && !!a.win; } }],
  kcCheck: function(X){ var j = jobI(X, "j1014") || {}, a = (j.appts || [])[0] || {}; return [[j.status === "Scheduled", "Hold removed"], [a.day === "Wed" && a.win === "8-10", "Wednesday, 8 to 10 AM"], [a.tech === "mike", "Mike"]]; } };

/* M2-4: reschedule and cancel */
var anaJ = function(X){ return jobI(X, "j1012") || { appts: [{}], notifs: [] }; };
G["tm2-4"] = { start: "customers", setup: function(h){ saved(h); },
  steps: [{ t: "Open Ana's record", do: "Click <b>Ana Kowalski</b>.", at: '[data-go="customer/c-ana"]', done: function(X){ return seen(X, /^customer\/c-ana/) || anaJ(X).appts[0].day === "Fri"; } },
    { t: "Open the Thursday job", do: "Click job <b>#1012</b> (77 Elm Street, Thursday).", at: '[data-go="job/j1012"]', done: function(X){ return seen(X, /^job\/j1012/); } },
    { t: "Edit the appointment", do: "Click the <b>&#9998;</b> on the appointment.", at: ['[data-act="apedit"]', '[data-go="job/j1012"]', '[data-go="customer/c-ana"]', '[data-nav="customers"]'], done: function(X){ return UI(X).ae === 0 || anaJ(X).appts[0].day === "Fri"; } },
    { t: "Friday, same window", do: "Change Date to <b>Fri, Dec 18</b>, keep 10 AM to 12 PM and Carlos. Click <b>Save Changes</b>.", at: ['[data-f="ap.day"]', '[data-act="apedit"]', '[data-go="job/j1012"]', '[data-go="customer/c-ana"]', '[data-nav="customers"]'], done: function(X){ return anaJ(X).appts[0].day === "Fri"; } },
    { t: "Resend the confirmation", do: "Moving a job doesn't send one. Click the <b>&#8942;</b> (More) on the appointment, then <b>Send booking confirmation</b>.", at: ['[data-act="resend"]', '[data-act="apmore"]', '[data-go="job/j1012"]', '[data-go="customer/c-ana"]', '[data-nav="customers"]'], done: function(X){ return anaJ(X).notifs.some(function(n){ return /resent/.test(n); }); } },
    { t: "Now Mr. Ortiz: open his job", do: "He fixed it himself. Open <b>Customers</b>, <b>Mr. Ortiz</b>, then job <b>#1013</b>.", at: ['[data-go="job/j1013"]', '[data-go="customer/c-ort"]', '[data-nav="customers"]'], done: function(X){ return seen(X, /^job\/j1013/); } },
    { t: "Cancel with a reason", do: "<b>Job Actions</b>, <b>Cancel</b>, reason <b>Customer fixed it</b>, then <b>Apply</b>.", at: ['[data-f="jx.creason"]', '[data-act="cancelform"]', '[data-act="jamenu"]', '[data-go="job/j1013"]', '[data-nav="customers"]'], done: function(X){ var j = jobI(X, "j1013") || {}; return j.status === "Canceled" && !!j.cancelReason; } }],
  kcSetup: function(h){ saved(h); },
  kcSteps: [{ t: "Move Mr. Ali's job", do: "Open his job, move it, resend the confirmation.", at: '[data-nav="customers"]', done: function(X){ var j = jobI(X, "j1011") || {}; return (!!j.movedSeq && (j.resentSeq || 0) > j.movedSeq) || j.status === "Canceled"; } }],
  kcCheck: function(X){ var j = jobI(X, "j1011") || { appts: [{}], notifs: [] }; return [[j.appts[0].day === "Tue" && j.appts[0].win === "2-4", "Moved to Tuesday, 2 to 4 PM"], [(j.resentSeq || 0) > (j.movedSeq || 0) && !!j.movedSeq, "Booking confirmation resent after the move"], [j.status !== "Canceled", "Moved, not canceled"]]; } };

/* M2-5: a second visit on the same job */
var hlj = function(X){ return jobI(X, "j1004") || { appts: [] }; };
G["tm2-5"] = { start: "dispatch", setup: function(h){ saved(h); },
  steps: [{ t: "Open the Harbor Landing job", do: "Click Carlos's <b>Supply Lines &bull; Harbor Landing</b> bar.", at: '[data-go="job/j1004"]', done: function(X){ return X.route() === "job/j1004" || hlj(X).appts.length > 1; } },
    { t: "Add Appointment", do: "In <b>Scheduled Appointments</b>, click <b>Add Appointment</b>.", at: ['[data-act="addappt"]', '[data-go="job/j1004"]', '[data-nav="dispatch"]'], done: function(X){ return !!UI(X).naOpen || hlj(X).appts.length > 1; } },
    { t: "Wednesday with Carlos", do: "Start Date <b>Wed, Dec 16</b>, <b>8 to 10 AM</b>, <b>Carlos</b>. Keep Send Booking Confirmation ticked, then <b>Schedule Appointment</b>.", at: ['[data-f="na.day"]', '[data-act="addappt"]', '[data-go="job/j1004"]', '[data-nav="dispatch"]'], done: function(X){ return hlj(X).appts.some(function(a){ return a.day === "Wed" && a.win === "8-10" && a.tech === "carlos"; }); } }],
  kcSetup: function(h){ addMaya(h); addJob(h, { c: "c-maya", l: "l-maya", type: "Water Heater - Install", bu: "Plumbing - Install", day: "Tue", win: "10-12", tech: "mike" }); saved(h); },
  kcSteps: [{ t: "Maya's second visit", do: "Open her install job and add Wednesday.", at: '[data-nav="customers"]', done: function(X){ return X.S.jobs.some(function(j){ return j.customerId === "c-maya" && j.appts.length > 1; }) || jobs(X).length > 0; } }],
  kcCheck: function(X){ var j = X.S.jobs.filter(function(j){ return j.customerId === "c-maya"; })[0] || { appts: [] }; var a = j.appts[1] || {};
    return [[j.appts.length === 2, "Second appointment on the same job (not a new job)"], [a.day === "Wed" && a.win === "8-10", "Wednesday, 8 to 10 AM"], [a.tech === "mike", "Mike"], [X.S.jobs.filter(function(j){ return j.customerId === "c-maya"; }).length === 1, "No second job made"]]; } };

/* M2-6: running behind */
G["tm2-6"] = { start: "dispatch", setup: function(h){ later(h, "Monday 11:30 AM"); h.state.alerts.push({ id: "al1", jobId: "j1005", active: true, opts: ["12 to 1 PM", "12:30 to 1:30 PM", "1 to 2 PM", "Tomorrow 8 to 10 AM"], time: "11:30 AM", text: "Appointment 1005-1 (Disposal, Mr. Nguyen, 10 AM to 12 PM) is still Scheduled. Carlos is Working at Harbor Landing." }); saved(h); },
  steps: [{ t: "Call the customer now", do: "In the Jobs Tray, open <b>Alerts</b> (red count) and read the alert: Carlos won't make the 10 to 12 window. Click <b>Call customer</b>.", at: ['[data-act="alertcall"]', '[data-act="tray"][data-v="Alerts"]'], done: function(X){ return (UI(X).modal || "").indexOf("alert:") === 0 || !X.S.alerts[0].active; } },
    { t: "Give a new time and note it", do: "Tell Mr. Nguyen Carlos is held up on an earlier job. Pick <b>12 to 1 PM</b>, write what you said, then <b>Save call note</b>. Then look at Carlos's 12 to 2 job (Mr. Lee).", at: ['[data-f="ac.win"]', '[data-act="alertcall"]', '[data-act="tray"][data-v="Alerts"]'], done: function(X){ return !X.S.alerts[0].active; } }],
  kcSetup: function(h){ later(h, "Monday 1:30 PM"); h.state.alerts.push({ id: "al2", jobId: "j1010", active: true, opts: ["2 to 3 PM", "2:30 to 3:30 PM", "3 to 4 PM", "Tomorrow 8 to 10 AM"], time: "1:30 PM", text: "Appointment 1010-1 (Maintenance Visit, Mrs. Ford, 12 to 2 PM) is still Scheduled. Danny is Working at Mrs. Walsh's." }); saved(h); },
  kcSteps: [{ t: "Call Mrs. Ford", do: "Use the alert.", at: ['[data-act="alertcall"]', '[data-act="tray"][data-v="Alerts"]'], done: function(X){ return !X.S.alerts[0].active; } }],
  kcCheck: function(X){ var a = X.S.alerts[0] || {}, j = jobI(X, "j1010") || { notes: [] }; return [[!a.active, "Called before the window ended"], [!!a.done && !/tomorrow/i.test(a.done), "Gave her a new time today"], [j.notes.length > 0, "Note added to the job"]]; } };

/* M2-9: message the tech */
G["tm2-9"] = { start: "dispatch", setup: function(h){ addMaya(h); later(h, "Monday 11:50 AM"); saved(h); },
  steps: [{ t: "Open Messages", do: "Click the <b>Messages</b> icon (speech bubble) at the top right of the board.", at: '[data-act="msgs"]', done: function(X){ return UI(X).modal === "msgs" || X.S.messages.length > 0; } },
    { t: "Pick Mike", do: "Pick <b>Mike</b>.", at: ['[data-f="mt"]', '[data-act="msgs"]'], done: function(X){ return UI(X).mt === "mike" || X.S.messages.length > 0; } },
    { t: "Send it", do: "Type <b>Maya Torres: use the side gate, code in the location note. Dog is out.</b> Then click <b>Send</b>. It stays with the job history.", at: ['[data-f="mtext"]', '[data-f="mt"]', '[data-act="msgs"]'], done: function(X){ return X.S.messages.some(function(m){ return m.tech === "mike" && /gate/i.test(m.text); }); } }],
  kcSetup: function(h){ saved(h); },
  kcSteps: [{ t: "Message Carlos", do: "Messages, Carlos, send.", at: '[data-act="msgs"]', done: function(X){ return X.S.messages.length > 0; } }],
  kcCheck: function(X){ var m = X.S.messages.filter(function(m){ return m.tech === "carlos"; })[0] || {}; return [[!!m.text, "Sent from the board to Carlos"], [/office|check in|check-in/i.test(m.text || ""), "Says to check in at the front office"]]; } };

/* =================== Day 3 (Dec 10 2026): billing, payments, AR, estimates and follow-up =================== */
var INV = function(X, id){ return (X.S.invoices || []).filter(function(v){ return v.id === id; })[0] || { items: [] }; };
var EST = function(X, id){ return (X.S.ests || []).filter(function(e){ return e.id === id; })[0] || {}; };
var PAYS = function(X, inv){ return (X.S.pays || []).filter(function(p){ return p.applied.some(function(a){ return a.inv === inv; }); }); };
var CU = function(X, id){ return custI(X, id) || { arNotes: [] }; };
var D3 = function(X){ return UI(X).d3 || {}; };
var OPP = function(X, jid){ return (jobI(X, jid) || {}).opp || { acts: [], status: "" }; };
/* a job with fixed ids, so lessons can point at it */
function fixJob(h, id, num, o){ if(h.state.jobs.some(function(j){ return j.id === id; })) return; h.state.jobs.push({ id: id, num: num, customerId: o.c, locationId: o.l, type: o.type, bu: o.bu || "Plumbing - Service", campaign: o.campaign || "Google Ads", priority: "Normal", summary: o.summary || "", po: o.po || "", tags: [],
  appts: [{ day: o.day || "Mon", win: o.win || "", tech: o.tech || "", status: o.status || "Done" }], status: o.status || "Done", holdReason: "", cancelReason: "", notes: [], notifs: o.notifs || [] }); if(h.state.nextJob <= num) h.state.nextJob = num + 1; }
function fixInv(h, id, o){ h.d3ensure(h.state); var v = h.mkInv(h.state, o); v.id = id; v.num = parseInt(id.slice(1), 10); if(h.state.nextInv <= v.num) h.state.nextInv = v.num + 1; return v; }
function fixEst(h, id, o){ var e = h.mkEst(h.state, o); e.id = id; e.num = parseInt(id.slice(1), 10); if(h.state.nextEst <= e.num) h.state.nextEst = e.num + 1; return e; }
function day3(h, clock, today){ h.d3ensure(h.state); h.state.clock = clock || "Tuesday 9:00 AM"; h.state.today = today == null ? 1 : today;
  ["j1001", "j1002", "j1004", "j1005", "j1008", "j1009", "j1003", "j1006", "j1007", "j1010", "j1011"].forEach(function(id){ var j = h.state.jobs.filter(function(x){ return x.id === id; })[0]; if(j){ j.status = "Done"; j.appts[0].status = "Done"; } }); }
/* Maya's Monday diagnostic visit (Mike, 12 to 2): the tank leaks and can't be fixed. $79 dispatch fee. */
function mayaDiag(h, sent){ addMaya(h); fixJob(h, "j1042", 1042, { c: "c-maya", l: "l-maya", type: "Water Heater - Leak", day: "Mon", win: "12-2", tech: "mike", summary: "Leaking from the bottom. Mike: tank is leaking, can't be repaired. Replacement quoted." });
  if(!(h.state.invoices || []).some(function(v){ return v.id === "i5101"; })) fixInv(h, "i5101", { job: "j1042", c: "c-maya", l: "l-maya", tech: "mike", d: 0, items: [["Dispatch Fee", 1, 79]], summary: "Diagnosed the water heater: tank leaking, can't be repaired. Replacement options quoted.", sent: !!sent }); }
function mayaOpts(h, o){ o = o || {}; fixEst(h, "e3101", { job: "j1042", c: "c-maya", l: "l-maya", tpl: "wh-good", sent: !!o.sent, d: 0 }); if(o.better) fixEst(h, "e3102", { job: "j1042", c: "c-maya", l: "l-maya", tpl: "wh-better", sent: !!o.sent, d: 0 }); fixEst(h, "e3103", { job: "j1042", c: "c-maya", l: "l-maya", tpl: "wh-best", sent: !!o.sent, d: 0 }); }
function hlaB(h, o){ o = o || {}; fixJob(h, "j1050", 1050, { c: "c-hla", l: "l-hla", type: "Repipe", bu: "Plumbing - Install", day: "Mon", tech: "carlos", summary: "Building B: repipe quoted after the Unit 7C leaks.", po: "4471", status: "Done" });
  var e = fixEst(h, "e3150", { job: "j1050", c: "c-hla", l: "l-hla", name: "Repipe - Building B", tpl: "repipe", items: [["Repipe Building B, PEX", 1, 5600], ["Wall patching", 1, 400]], status: o.sold ? "Sold" : "Open", soldBy: o.sold ? "carlos" : "", d: 0 }); return e; }
var fdate = function(X, n){ return X.H && X.H.fmtD ? X.H.fmtD(n) : ""; };
var openInv = function(id, num){ return { t: "Open invoice #" + num, do: "Click invoice <b>" + num + "</b>.", at: ['[data-go="invoice/' + id + '"]', '[data-nav="invoices"]'], done: function(X){ return X.route() === "invoice/" + id || seen(X, new RegExp("^(invoice|pay)/" + id)); } }; };
var collect = function(inv, then){ return { t: "Collect and apply payment", do: "In the list on the left, click <b>Collect and apply payment</b>.", at: ['[data-act="ivact"][data-v="pay"]', '[data-go="invoice/' + inv + '"]'], done: function(X){ return X.route() === "pay/" + inv || (then ? then(X) : false); } }; };

/* M3-1: invoice the dispatch fee first */
var mayaSent = function(X){ return !!INV(X, "i5101").sent; };
G["tm3-1"] = { start: "dispatch", setup: function(h){ day3(h, "Monday 3:00 PM", 0); mayaDiag(h); saved(h); },
  steps: [{ t: "Open Maya's job", do: "On the board, scroll to Mike's <b>12 to 2</b> job (Water Heater, Maya Torres, Done) and click it.", at: ['[data-go="job/j1042"]', '[data-nav="dispatch"]'], done: function(X){ return X.route() === "job/j1042" || seen(X, /^invoice\/i5101/) || mayaSent(X); } },
    { t: "Open its invoice", do: "At the top of the job, under <b>Invoice</b>, click <b>#5101</b>.", at: ['[data-go="invoice/i5101"]', '[data-go="job/j1042"]'], done: function(X){ return X.route() === "invoice/i5101" || mayaSent(X); } },
    { t: "Check it", do: "Read it: one item, the <b>$79 Dispatch Fee</b>, Technician <b>Mike</b>, the summary, Bill To <b>Maya Torres</b>, Business Unit <b>Plumbing - Service</b>. Sent Status says <b>Not Sent</b>, so Mike didn't send it from his app. Then click the <b>email</b> icon at the top.", at: ['[data-act="ivsend"]', '[data-go="invoice/i5101"]'], done: function(X){ return !!D3(X).em || mayaSent(X); } },
    { t: "Send it", do: "<b>To</b> already has her email. Click <b>Send</b>. The install will be its own job and invoice later, so nothing else goes on this one.", at: ['[data-act="emsend"]', '[data-act="ivsend"]'], done: mayaSent }],
  kcSetup: function(h){ day3(h, "Monday 3:00 PM", 0); var w = h.state.customers.filter(function(c){ return c.id === "c-wal"; })[0]; w.email = "walsh.home@example.com";
    fixInv(h, "i5120", { job: "j1009", c: "c-wal", l: "l-wal", tech: "danny", bu: "HVAC - Service", items: [["Furnace repair: igniter replaced", 1, 285], ["Dispatch Fee", 1, 79]], summary: "Replaced the igniter. Furnace running.", d: 0 }); saved(h); },
  kcSteps: [{ t: "Send the Walsh invoice", do: "Find Danny's furnace job at the Walsh home and send its invoice.", at: '[data-nav="dispatch"]', done: function(X){ return !!INV(X, "i5120").sent; } }],
  kcCheck: function(X){ var v = INV(X, "i5120"); return [[!!v.sent, "Walsh invoice sent"], [/walsh/i.test(v.sentTo || ""), "Sent to Mrs. Walsh's email"], [!INV(X, "i5101").sent, "Only the Walsh invoice sent (not Maya's)"]]; } };

/* M3-2: she pays by check at the door */
var mayaChk = function(X){ return PAYS(X, "i5101").some(function(p){ return p.type === "Check" && p.check === "2217" && Math.abs(p.amount - 79) < 0.01; }); };
G["tm3-2"] = { start: "invoices", setup: function(h){ day3(h, "Monday 3:30 PM", 0); mayaDiag(h, true); saved(h); },
  steps: [openInv("i5101", "5101"), collect("i5101", mayaChk),
    { t: "Check, and its number", do: "Set <b>Payment Type</b> to <b>Check</b>. A <b>Check Number</b> field appears: type <b>2217</b>.", at: ['[data-f="d3.pay.type"]', '[data-act="ivact"][data-v="pay"]'], done: function(X){ var P = D3(X).pay || {}; return (P.type === "Check" && String(P.check || "").trim() === "2217") || mayaChk(X); } },
    { t: "Amount and date", do: "<b>Amount</b> <b>79</b>. Leave today's date.", at: ['[data-f="d3.pay.amount"]', '[data-f="d3.pay.type"]'], done: function(X){ var P = D3(X).pay || {}; return parseFloat(P.amount) === 79 || mayaChk(X); } },
    { t: "Apply it and save", do: "Under Apply Payment, keep <b>Apply to Invoice</b> and invoice <b>5101</b> ticked. Click <b>Save</b>. The balance goes to $0.00.", at: ['[data-act="paysave"]:not([data-v])', '[data-f="d3.pay.amount"]'], done: mayaChk }],
  kcSetup: function(h){ day3(h, "Monday 4:00 PM", 0); fixInv(h, "i5121", { job: "j1005", c: "c-ngu", l: "l-ngu", tech: "carlos", items: [["Disposal replaced", 1, 185]], summary: "New disposal installed.", sent: true, d: 0 }); saved(h); },
  kcSteps: [{ t: "Record Mr. Nguyen's cash", do: "Invoices, his invoice, record it.", at: '[data-nav="invoices"]', done: function(X){ return PAYS(X, "i5121").length > 0; } }],
  kcCheck: function(X){ var p = PAYS(X, "i5121")[0] || {}; return [[p.type === "Cash", "Payment Type: Cash"], [Math.abs((p.amount || 0) - 185) < 0.01, "Amount $185"], [!!p.id && X.H.invBal(INV(X, "i5121")) === 0, "Applied to his invoice (balance $0)"]]; } };

/* M3-3: yesterday's finished jobs with no invoice sent */
var rey = function(X){ return INV(X, "i5131"); }, gre = function(X){ return INV(X, "i5130"); };
G["tm3-3"] = { start: "calls", setup: function(h){ day3(h, "Tuesday 8:30 AM", 1);
    fixInv(h, "i5130", { job: "j1002", c: "c-gre", l: "l-gre", tech: "mike", items: [["Toilet rebuild kit, installed", 1, 165]], summary: "Rebuilt the toilet tank. No more running.", d: 0 });
    fixInv(h, "i5131", { job: "j1007", c: "c-rey", l: "l-rey", tech: "carlos", items: [], summary: "", d: 0 });
    fixInv(h, "i5132", { job: "j1001", c: "c-pat", l: "l-pat", tech: "mike", items: [["Leak under sink: P-trap replaced", 1, 145]], summary: "Replaced the P-trap.", d: 0, sent: true, review: "Reviewed" }); saved(h); },
  steps: [nav("invoices", "Invoices") , { t: "Not Sent", do: "Under <b>NEEDS REVIEW</b>, click the <b>Not Sent</b> card.", at: ['[data-act="ifil"][data-v="nr-not"]', '[data-nav="invoices"]'], done: function(X){ return D3(X).ifil === "nr-not" || rey(X).review === "On Hold"; } },
    { t: "A $0 invoice", do: "Mr. Reyes's invoice is <b>$0.00</b>. Click <b>5131</b> to open it.", at: ['[data-go="invoice/i5131"]', '[data-act="ifil"][data-v="nr-not"]', '[data-nav="invoices"]'], done: function(X){ return X.route() === "invoice/i5131" || rey(X).review === "On Hold"; } },
    { t: "No items: hold it and ask", do: "No items, no summary. Don't send it. Click <b>Review Status</b> and pick <b>On Hold</b>. Then ask Carlos what he did at the backflow test.", at: ['[data-act="ivrs"][data-v="On Hold"]', '[data-act="ivrsm"]', '[data-go="invoice/i5131"]'], done: function(X){ return rey(X).review === "On Hold"; } },
    { t: "Back to the list", do: "Click <b>Invoices</b> in the left menu, then open Mr. Greene's <b>5130</b>.", at: ['[data-go="invoice/i5130"]', '[data-nav="invoices"]'], done: function(X){ return X.route() === "invoice/i5130" || gre(X).sent; } },
    { t: "Right: mark it reviewed", do: "$165 for the toilet rebuild, Mike, a summary. It's right. <b>Review Status</b> &gt; <b>Reviewed</b>.", at: ['[data-act="ivrs"][data-v="Reviewed"]', '[data-act="ivrsm"]', '[data-go="invoice/i5130"]'], done: function(X){ return gre(X).review === "Reviewed"; } },
    { t: "Send it", do: "Click the <b>email</b> icon. Mr. Greene has no email on file: ask your manager or call him for one. For now type <b>greene@example.com</b> and click <b>Send</b>.", at: ['[data-act="emsend"]', '[data-act="ivsend"]'], done: function(X){ return !!gre(X).sent; } }],
  kcSetup: function(h){ day3(h, "Tuesday 8:30 AM", 1); fixInv(h, "i5133", { job: "j1004", c: "c-hla", l: "l-hla", tech: "carlos", items: [["Replace supply lines, Unit 7C", 1, 420]], summary: "Unit 7C: replaced both supply lines.", d: 0, terms: "Net 30" }); saved(h); },
  kcSteps: [{ t: "Harbor Landing's invoice", do: "It's missing the PO. Fix it, review it, send it.", at: '[data-nav="invoices"]', done: function(X){ return !!INV(X, "i5133").sent; } }],
  kcCheck: function(X){ var v = INV(X, "i5133"); return [[v.po === "4471", "PO 4471 added"], [v.review === "Reviewed", "Marked Reviewed"], [!!v.sent, "Sent"], [logIdx(X, "ivdetails") >= 0 && logIdx(X, "ivdetails") < logIdx(X, "ivsend"), "PO added before it went out"]]; } };

/* M3-6: Harbor Landing is 45 days past due */
var hlaC = function(X){ return CU(X, "c-hla"); };
G["tm3-6"] = { start: "calls", setup: function(h){ day3(h, "Monday 9:00 AM", 0);
    fixInv(h, "i5140", { job: "j1004", c: "c-hla", l: "l-hla", tech: "carlos", items: [["Replace supply lines, Unit 7C", 1, 420]], d: -75, age: 45, exported: true, sent: true, terms: "Net 30", po: "4471", review: "Reviewed" });
    fixInv(h, "i5141", { job: "j1011", c: "c-ali", l: "l-ali", tech: "danny", bu: "HVAC - Service", items: [["Thermostat replaced", 1, 210]], d: -5, age: 0, exported: true, sent: true, review: "Reviewed" }); saved(h); },
  steps: [nav("ar", "AR Management"),
    { t: "Only the overdue ones", do: "Set <b>Min. Days Past Due</b> to <b>30</b> and click <b>Apply Filters</b>.", at: ['[data-act="arapply"]', '[data-f="d3.arf.min"]'], done: function(X){ return log(X, "arfilter", function(l){ return l.min >= 30; }) || !!hlaC(X).stmtAt; } },
    { t: "Harbor Landing, 31-60", do: "Harbor Landing shows $420.00 in <b>31-60</b>. Their terms are Net 30, so it really is overdue. Click the row's <b>more</b> menu (three dots).", at: ['[data-act="armore"][data-id="c-hla"]', '[data-act="arapply"]'], done: function(X){ return UI(X).menu === "arc-hla" || !!hlaC(X).stmtAt; } },
    { t: "Email the statement", do: "Click <b>Email Statement</b>. It carries every open invoice, so there's nothing to dispute.", at: ['[data-act="arstmt"][data-id="c-hla"]', '[data-act="armore"][data-id="c-hla"]'], done: function(X){ return !!hlaC(X).stmtAt; } },
    { t: "Call, then note it", do: "Call the number in the menu (Erin Cole, property manager). Then click the <b>notes</b> icon on the row and write what she said, for example <b>12/14 called Erin, check goes out Friday</b>. Save the note. Day 45 with no payment: tell your manager about the certified letter.", at: ['[data-act="notesave2"]', '[data-act="arnote"][data-id="c-hla"]'], done: function(X){ return hlaC(X).arNotes.length > 0; } }],
  kcSetup: function(h){ day3(h, "Monday 9:00 AM", 0); var f = h.state.customers.filter(function(c){ return c.id === "c-for"; })[0]; f.email = "ford.family@example.com";
    fixInv(h, "i5142", { job: "j1010", c: "c-for", l: "l-for", tech: "danny", bu: "HVAC - Service", items: [["Maintenance visit and capacitor", 1, 320]], d: -15, age: 15, exported: true, sent: true, review: "Reviewed" }); saved(h); },
  kcSteps: [{ t: "Mrs. Ford, 15 days past due", do: "Do today's step from the schedule and note it on her.", at: '[data-nav="ar"]', done: function(X){ return CU(X, "c-for").arNotes.length > 0; } }],
  kcCheck: function(X){ var c = CU(X, "c-for"); return [[c.arNotes.length > 0, "Note added on the customer"], [/call|phone|spoke|voicemail|no answer/i.test(c.arNotes.join(" ")), "Day 15: you called her (the note says so)"]]; } };

/* M3-8: take a deposit on sold work */
var hlaDep = function(X){ return PAYS(X, "i5150").some(function(p){ return Math.abs(p.amount - 3000) < 0.01; }); };
G["tm3-8"] = { kcStart: "calls", start: "job/j1050", setup: function(h){ day3(h, "Tuesday 10:00 AM", 1); hlaB(h, { sold: true }); fixInv(h, "i5150", { job: "j1050", c: "c-hla", l: "l-hla", tech: "carlos", bu: "Plumbing - Install", items: [["Repipe Building B, PEX", 1, 5600], ["Wall patching", 1, 400]], summary: "Building B repipe, sold. Deposit before the pipe is ordered.", terms: "Net 30", po: "4471", d: 1 }); saved(h); },
  steps: [{ t: "Open the job's invoice", do: "This is the job where the Building B repipe was sold ($6,000). Under <b>Invoice</b> at the top, click <b>#5150</b>.", at: ['[data-go="invoice/i5150"]'], done: function(X){ return X.route() === "invoice/i5150" || seen(X, /^pay\/i5150/) || hlaDep(X); } },
    collect("i5150", hlaDep),
    { t: "The deposit", do: "Bill set the deposit at half: <b>3000</b>. Harbor Landing pays by <b>Check</b>, number <b>10442</b>. Fill in Payment Type, Check Number and Amount.", at: ['[data-f="d3.pay.type"]', '[data-act="ivact"][data-v="pay"]'], done: function(X){ var P = D3(X).pay || {}; return (P.type === "Check" && parseFloat(P.amount) === 3000) || hlaDep(X); } },
    { t: "Apply and save", do: "Keep invoice 5150 ticked and click <b>Save</b>. Then check the balance on the invoice: <b>$3,000.00</b> left.", at: ['[data-act="paysave"]:not([data-v])', '[data-f="d3.pay.amount"]'], done: hlaDep }],
  kcSetup: function(h){ day3(h, "Tuesday 11:00 AM", 1); mayaDiag(h, true); fixJob(h, "j1060", 1060, { c: "c-maya", l: "l-maya", type: "Water Heater - Install", bu: "Plumbing - Install", day: "Tue", win: "10-12", tech: "mike", status: "Scheduled", summary: "Install: Water Heater 50 gal - Better." });
    fixInv(h, "i5160", { job: "j1060", c: "c-maya", l: "l-maya", tech: "mike", bu: "Plumbing - Install", items: h.ESTTPL[1].items, summary: "Water Heater 50 gal - Better, sold.", d: 1 }); saved(h); },
  kcSteps: [{ t: "Maya's $500 card deposit", do: "Find her install job's invoice and record it.", at: '[data-nav="customers"]', done: function(X){ return PAYS(X, "i5160").length > 0; } }],
  kcCheck: function(X){ var p = PAYS(X, "i5160")[0] || { applied: [] }, a = p.applied.filter(function(x){ return x.inv === "i5160"; })[0] || {}; return [[Math.abs((p.amount || 0) - 500) < 0.01, "Amount $500"], [/Visa|MasterCard|AMEX|Discover/.test(p.type || ""), "A card payment type"], [Math.abs((a.amt || 0) - 500) < 0.01 && !PAYS(X, "i5101").length, "All $500 on the install invoice, none on the $79 one"]]; } };

/* M3-9: Harbor Landing's terms and PO */
var t9 = function(X){ return INV(X, "i5170"); };
G["tm3-9"] = { kcStart: "calls", start: "invoice/i5170", setup: function(h){ day3(h, "Tuesday 9:30 AM", 1); fixInv(h, "i5170", { job: "j1004", c: "c-hla", l: "l-hla", tech: "carlos", items: [["Replace supply lines, Unit 7C", 1, 420]], summary: "Unit 7C: replaced both supply lines.", d: 1, terms: "Due Upon Receipt" }); saved(h); },
  steps: [{ t: "Read the invoice", do: "Bill To is <b>Harbor Landing Apartments</b> (not the tenant). But Payment Term says <b>Due Upon Receipt</b> and Customer PO # says <b>None</b>. Harbor Landing pays Net 30 and needs PO 4471 on every invoice. Click <b>Update payment terms &amp; due date</b>.", at: '[data-act="ivact"][data-v="terms"]', done: function(X){ return D3(X).ivp === "terms" || t9(X).terms === "Net 30"; } },
    { t: "Net 30", do: "Pick <b>Net 30</b> and click <b>Save</b>. The due date moves 30 days out.", at: ['[data-act="ivterms"]', '[data-f="d3.terms"]', '[data-act="ivact"][data-v="terms"]'], done: function(X){ return t9(X).terms === "Net 30"; } },
    { t: "Add the PO", do: "Click <b>Update invoice details</b>. Type <b>4471</b> in <b>Customer PO #</b> and click <b>Save</b>.", at: ['[data-act="ivdetails"]', '[data-f="d3.ipo"]', '[data-act="ivact"][data-v="details"]'], done: function(X){ return t9(X).po === "4471"; } },
    { t: "Now send it", do: "Click the <b>email</b> icon. It goes to the property manager's email. Click <b>Send</b>. (The Net 30 term itself is set on the customer by your manager: Edit Customer &gt; Payment Details.)", at: ['[data-act="emsend"]', '[data-act="ivsend"]'], done: function(X){ return !!t9(X).sent; } }],
  kcSetup: function(h){ day3(h, "Tuesday 9:30 AM", 1); fixInv(h, "i5171", { job: "j1004", c: "c-hla", l: "l-hla", tech: "carlos", items: [["Faucet cartridge, Unit 3A", 1, 140]], summary: "Unit 3A: kitchen faucet cartridge replaced.", d: 1, terms: "Due Upon Receipt" }); saved(h); },
  kcSteps: [{ t: "The Unit 3A invoice (PO 4490)", do: "Fix the terms and the PO, then send it.", at: '[data-nav="invoices"]', done: function(X){ return !!INV(X, "i5171").sent; } }],
  kcCheck: function(X){ var v = INV(X, "i5171"); return [[v.terms === "Net 30", "Net 30"], [v.po === "4490", "PO 4490"], [!!v.sent, "Sent"]]; } };

/* M4-1: build the replacement estimate with 3 options */
var hasBetter = function(X){ return (X.S.ests || []).some(function(e){ return e.jobId === "j1042" && e.tpl === "wh-better"; }); };
G["tm4-1"] = { kcStart: "calls", start: "job/j1042", setup: function(h){ day3(h, "Monday 2:30 PM", 0); mayaDiag(h); mayaOpts(h); saved(h); },
  steps: [{ t: "Find the estimates", do: "Scroll to <b>Estimates</b> on Maya's job. Mike built <b>Good</b> and <b>Best</b>. Click <b>Water Heater 50 gal - Good</b> to check it.", at: ['[data-go="est/e3101"]'], done: function(X){ return X.route() === "est/e3101" || hasBetter(X); } },
    { t: "Check it", do: "Heater, labor, permit, haul-away: all there, prices from the price book, a clear name and summary. Good. Now go back to the job: click <b>#1042</b> next to Job.", at: ['[data-go="job/j1042"]'], done: function(X){ return (X.route() === "job/j1042" && seen(X, /^est\//)) || hasBetter(X); } },
    { t: "The middle option is missing", do: "There's no <b>Better</b>. Click <b>Job Actions</b>, then <b>Add an Estimate</b>.", at: ['[data-act="eaddopen"]', '[data-act="jamenu"]'], done: function(X){ return !!D3(X).ea || hasBetter(X); } },
    { t: "Pick the template", do: "Tick <b>Water Heater 50 gal - Better</b> and click <b>Add</b>. Each template you pick becomes its own estimate.", at: ['[data-act="eaadd"]', '[data-act="eatick"][data-v="wh-better"]', '[data-act="eaddopen"]', '[data-act="jamenu"]'], done: hasBetter }],
  kcSetup: function(h){ day3(h, "Tuesday 10:00 AM", 1); fixJob(h, "j1051", 1051, { c: "c-hla", l: "l-hla", type: "Repipe", bu: "Plumbing - Install", tech: "carlos", day: "Tue", summary: "Building C: same failing pipe as Building B. Quote a repipe.", status: "Done" }); saved(h); },
  kcSteps: [{ t: "Building C's repipe option", do: "Open the Building C job (Customers, Harbor Landing) and add the repipe estimate from its template.", at: '[data-nav="customers"]', done: function(X){ return (X.S.ests || []).some(function(e){ return e.jobId === "j1051"; }); } }],
  kcCheck: function(X){ var es = (X.S.ests || []).filter(function(e){ return e.jobId === "j1051"; }); return [[es.some(function(e){ return e.tpl === "repipe"; }), "Repipe estimate added on the Building C job"], [!es.some(function(e){ return /^wh-/.test(e.tpl); }), "No water heater templates added by mistake"]]; } };

/* M4-2: send it online */
var allSent = function(X){ return ["e3101", "e3102", "e3103"].every(function(id){ return EST(X, id).sent; }); };
G["tm4-2"] = { kcStart: "calls", start: "job/j1042", setup: function(h){ day3(h, "Monday 2:45 PM", 0); mayaDiag(h); mayaOpts(h, { better: true }); saved(h); },
  steps: [{ t: "Send Estimates", do: "In <b>Estimates</b> on Maya's job, click <b>Send Estimates</b>.", at: ['[data-act="esopen"]'], done: function(X){ return !!D3(X).es || allSent(X); } },
    { t: "All three, to her email", do: "All three options are ticked and <b>To</b> has her email. Click <b>Send</b>. She gets a link and a PDF, clicks <b>Accept Now</b> on the one she wants and signs.", at: ['[data-act="esgo"]', '[data-act="esopen"]'], done: allSent }],
  kcSetup: function(h){ day3(h, "Tuesday 10:00 AM", 1); hlaB(h); saved(h); },
  kcSteps: [{ t: "Send Harbor Landing the repipe", do: "Open the Building B job and send the estimate to the property manager.", at: '[data-nav="customers"]', done: function(X){ return !!EST(X, "e3150").sent; } }],
  kcCheck: function(X){ var e = EST(X, "e3150"); return [[!!e.sent, "Estimate sent"], [/harborlanding/i.test(e.sentTo || ""), "To the property manager's email"]]; } };

/* M4-3: two days, no answer: follow up and log it */
var mOpp = function(X){ return OPP(X, "j1042"); };
G["tm4-3"] = { start: "calls", setup: function(h){ day3(h, "Wednesday 10:00 AM", 2); mayaDiag(h, true); mayaOpts(h, { better: true, sent: true }); saved(h); },
  steps: [nav("unsold", "Unsold Estimates"),
    { t: "Open Maya's opportunity", do: "Maya's row shows 3 open estimates and <b>Not Attempted</b>. Click her name (in ServiceTitan you double-click the row).", at: ['[data-act="oppopen"][data-id="j1042"]', '[data-nav="unsold"]'], done: function(X){ return D3(X).opp === "j1042" || mOpp(X).acts.length > 0; } },
    { t: "Call her, then Log Activity", do: "Call Maya (read the options first so you can answer questions). Then click <b>Log Activity</b>.", at: ['[data-act="laopen"]', '[data-act="oppopen"][data-id="j1042"]'], done: function(X){ return !!D3(X).la || mOpp(X).acts.length > 0; } },
    { t: "What she said", do: "Type <b>Call</b>, Outcome <b>Connected</b>. Description: <b>Still deciding between Good and Better. Wants to ask her husband. Call back Friday.</b> Click <b>Save</b>.", at: ['[data-act="lasave"]', '[data-f="d3.lad"]', '[data-act="laopen"]'], done: function(X){ return mOpp(X).acts.length > 0; } },
    { t: "Set the next follow-up", do: "Under <b>Next follow-up</b>, type <b>12/18/2026</b> (Friday) and click <b>Save</b>. She hasn't said no, so the opportunity stays open.", at: ['[data-act="nextsave"]', '[data-f="d3.next"]'], done: function(X){ return !!mOpp(X).next; } }],
  kcSetup: function(h){ day3(h, "Thursday 10:00 AM", 3); var e = hlaB(h); e.sent = true; saved(h); },
  kcSteps: [{ t: "Harbor Landing's repipe", do: "Erin didn't answer. Log it and set the next follow-up.", at: '[data-nav="unsold"]', done: function(X){ return OPP(X, "j1050").acts.length > 0 && !!OPP(X, "j1050").next; } }],
  kcCheck: function(X){ var o = OPP(X, "j1050"), a = o.acts[0] || {}; return [[a.type === "Call", "Call logged"], [/No Answer|Left Voicemail|Busy/.test(a.outcome || ""), "Outcome shows she didn't pick up"], [!!o.next, "Next follow-up date set"]]; } };

/* M4-4: she picks the middle option: mark it sold */
var b4 = function(X){ return EST(X, "e3102"); };
var others4 = function(X){ return EST(X, "e3101").status === "Dismissed" && EST(X, "e3103").status === "Dismissed"; };
G["tm4-4"] = { start: "unsold", setup: function(h){ day3(h, "Friday 9:00 AM", 4); mayaDiag(h, true); mayaOpts(h, { better: true, sent: true }); saved(h); },
  steps: [{ t: "Open Maya's opportunity", do: "Click <b>Maya Torres</b>.", at: ['[data-act="oppopen"][data-id="j1042"]', '[data-nav="unsold"]'], done: function(X){ return D3(X).opp === "j1042" || b4(X).status === "Sold"; } },
    { t: "Open the middle option", do: "Under <b>Estimates</b>, click <b>Water Heater 50 gal - Better</b>.", at: ['[data-go="est/e3102"]'], done: function(X){ return X.route() === "est/e3102" || b4(X).status === "Sold"; } },
    { t: "Sold/Convert", do: "Click <b>Sold/Convert</b>.", at: ['[data-act="soldopen"]', '[data-go="est/e3102"]'], done: function(X){ return !!D3(X).sold || b4(X).status === "Sold"; } },
    { t: "Who sold it", do: "Sold By <b>Mike</b> (he built it and presented it). Click <b>Apply</b>.", at: ['[data-act="soldapply"]', '[data-f="d3.soldby"]', '[data-act="soldopen"]'], done: function(X){ return b4(X).status === "Sold" && b4(X).soldBy === "mike"; } },
    { t: "Close the other two", do: "Click <b>Opportunity: Open</b>, then each other option's <b>three dots</b> &gt; <b>Dismiss</b>. Dismiss estimates, don't delete them.", at: ['[data-act="oedis"]', '[data-act="oemenu"]', '[data-act="oppopen"]'], done: others4 }],
  kcSetup: function(h){ day3(h, "Friday 9:00 AM", 4); hlaB(h); fixEst(h, "e3151", { job: "j1050", c: "c-hla", l: "l-hla", name: "Repipe - Buildings B and C", tpl: "repipe", items: [["Repipe Buildings B and C, PEX", 1, 10800], ["Wall patching", 1, 800]], d: 0 }); saved(h); },
  kcSteps: [{ t: "Harbor Landing picks Building B only", do: "Carlos presented both. Mark the right one sold and close the other.", at: '[data-nav="unsold"]', done: function(X){ var a = EST(X, "e3150").status, b = EST(X, "e3151").status; return (a === "Sold" && b !== "Open") || (b === "Sold" && a !== "Open"); } }],
  kcCheck: function(X){ var a = EST(X, "e3150"), b = EST(X, "e3151"); return [[a.status === "Sold", "Building B estimate sold"], [a.soldBy === "carlos", "Sold By Carlos"], [b.status === "Dismissed", "The B and C option dismissed (not left open)"]]; } };

/* M4-5: book the sold install as its own job */
var inst = function(X){ return jobI(X, EST(X, "e3102").bookedJob || "") || null; };
G["tm4-5"] = { kcStart: "calls", start: "est/e3102", setup: function(h){ day3(h, "Friday 9:15 AM", 4); mayaDiag(h, true); mayaOpts(h, { better: true, sent: true }); var s = h.state.ests;
    s.forEach(function(e){ if(e.id === "e3102"){ e.status = "Sold"; e.soldBy = "mike"; } else if(e.jobId === "j1042") e.status = "Dismissed"; }); saved(h); },
  steps: [{ t: "Select the items", do: "On the sold estimate, tick <b>Select All</b>.", at: '[data-act="eselall"]', done: function(X){ var S = D3(X).esel || {}; return Object.keys(S).some(function(k){ return S[k]; }) || !!inst(X) || !!(B(X) || {}).fromEst; } },
    { t: "Book New Job", do: "Click <b>Book New Job</b>. Job Booking opens with Maya and the install filled in.", at: ['[data-act="ebook"]', '[data-act="eselall"]'], done: function(X){ return !!(B(X) || {}).fromEst || !!inst(X); } },
    { t: "A day and a window", do: "Job Type (<b>Water Heater - Install</b>) and Business Unit (<b>Plumbing - Install</b>) are filled, and the summary lists the sold items. Maya asked for Tuesday: set <b>Start Date</b> to <b>Tue, Dec 15</b>, click <b>Get Availability</b>, pick <b>10 AM to 12 PM</b>, and pick <b>Mike</b> as Technician.", at: ['[data-act="slot"][data-d="Tue"][data-w="10-12"]', '[data-act="avail"]', '[data-f="booking.job.day"]'], done: function(X){ var j = BJ(X); return (j.day === "Tue" && !!j.win) || !!inst(X); } },
    { t: "Book it", do: "Click <b>Book job</b>. The install is its own job, with its own invoice later.", at: '[data-act="book"]', done: function(X){ return !!inst(X); } }],
  kcSetup: function(h){ day3(h, "Friday 10:00 AM", 4); hlaB(h, { sold: true }); saved(h); },
  kcSteps: [{ t: "Book Harbor Landing's repipe", do: "From the sold estimate, book it for Wednesday with Carlos.", at: '[data-nav="unsold"]', done: function(X){ return !!EST(X, "e3150").bookedJob; } }],
  kcCheck: function(X){ var j = jobI(X, EST(X, "e3150").bookedJob || "") || { appts: [{}] }, a = j.appts[0] || {}; return [[!!j.id, "Booked from the sold estimate"], [j.type === "Repipe", "Job Type: Repipe"], [j.bu === "Plumbing - Install", "Business Unit: Plumbing - Install"], [a.day === "Wed" && !!a.win, "Wednesday, with a window"], [a.tech === "carlos", "Carlos"]]; } };

/* =================== Day 4 (Dec 10 2026): the books, payroll, logins, purchase orders, memberships =================== */
var BAT = function(X, f){ return (X.S.batches || []).filter(f || function(){ return true; }); };
var newBat = function(X){ return BAT(X, function(b){ return X.base.batches.indexOf(b.id) < 0; }); };
var DEP = function(X){ return (X.S.deposits || []).filter(function(d){ return X.base.deps.indexOf(d.id) < 0; }); };
var PAY = function(X, id){ return (X.S.pays || []).filter(function(p){ return p.id === id; })[0] || { applied: [] }; };
var EMP = function(X, id){ return (X.S.emps || []).filter(function(e){ return e.id === id; })[0] || {}; };
var EMPN = function(X, re){ return (X.S.emps || []).filter(function(e){ return re.test(e.name || ""); })[0] || null; };
var POS = function(X, jid){ return (X.S.pos || []).filter(function(p){ return p.jobId === jid; }); };
var MEM = function(X, cid){ return (X.S.mems || []).filter(function(m){ return m.c === cid; })[0] || null; };
var RSE = function(X, id){ return (X.S.rses || []).filter(function(r){ return r.id === id; })[0] || { fu: [] }; };
var TSH = function(X, t, d){ return X.H.tsHours ? X.H.tsHours(t, d) : 0; };
var PR = function(X, t){ return ((X.S.payroll || {})[t]) || {}; };
var D4g = function(X){ return UI(X).d4 || {}; };
function fixPay(h, id, o){ var p = h.mkPay(h.state, o); p.id = id; p.num = parseInt(id.slice(1), 10); if(h.state.nextPay <= p.num) h.state.nextPay = p.num + 1; return p; }
function day4(h, clock, today){ day3(h, clock, today); h.d4ensure(h.state); }
/* Friday Dec 18: the week's reviewed invoices and their payments */
function week(h){ mayaDiag(h, true); var S = h.state, by = function(id){ return S.invoices.filter(function(v){ return v.id === id; })[0]; }; by("i5101").review = "Reviewed";
  fixInv(h, "i5121", { job: "j1005", c: "c-ngu", l: "l-ngu", tech: "carlos", items: [["Disposal replaced", 1, 185]], summary: "New disposal installed.", sent: true, review: "Reviewed", d: 0 });
  fixInv(h, "i5130", { job: "j1002", c: "c-gre", l: "l-gre", tech: "mike", items: [["Toilet rebuild kit, installed", 1, 165]], summary: "Rebuilt the toilet tank.", sent: true, review: "Reviewed", d: 0 });
  fixInv(h, "i5131", { job: "j1007", c: "c-rey", l: "l-rey", tech: "carlos", items: [], summary: "", review: "On Hold", d: 0 });
  fixInv(h, "i5170", { job: "j1004", c: "c-hla", l: "l-hla", tech: "carlos", items: [["Replace supply lines, Unit 7C", 1, 420]], summary: "Unit 7C: replaced both supply lines.", terms: "Net 30", po: "4471", sent: true, review: "Reviewed", d: 1 });
  fixPay(h, "p801", { c: "c-maya", type: "Check", check: "2217", amount: 79, applied: [{ inv: "i5101", amt: 79 }], d: 0 });
  fixPay(h, "p802", { c: "c-ngu", type: "Cash", amount: 185, applied: [{ inv: "i5121", amt: 185 }], d: 0 });
  fixPay(h, "p803", { c: "c-hla", type: "Check", check: "10467", amount: 420, applied: [{ inv: "i5170", amt: 420 }], d: 3 }); }
var wkInv = ["i5101", "i5121", "i5130", "i5170"];
var bat1 = function(X){ return newBat(X).filter(function(b){ return wkInv.every(function(id){ return INV(X, id).batchId === b.id; }); })[0] || null; };

/* M5-1: Friday: batch, post and export the week */
G["tm5-1"] = { start: "calls", setup: function(h){ day4(h, "Friday 2:00 PM", 4); week(h); saved(h); },
  steps: [nav("batch", "Batch/Export Transactions"),
    { t: "Review, then make a batch", do: "Under <b>Unbatched</b> are this week's invoices. Four are <b>Reviewed</b>. Mr. Reyes's $0 invoice (5131) is <b>On Hold</b>, so it stays out. Click <b>Select a batch</b>, then <b>Create a new batch</b>.", at: ['[data-act="bnew"]', '[data-act="bmenu"]'], done: function(X){ return !!D4g(X).bn || newBat(X).length > 0; } },
    { t: "Name it", do: "Type <b>12/18 Plumbing Service invoices</b> and click <b>Create</b>. A clear name (date, type, business unit) tells the bookkeeper what's inside.", at: ['[data-act="bcreate"]', '[data-f="d4.bn.name"]'], done: function(X){ return newBat(X).length > 0; } },
    { t: "Batch the reviewed invoices", do: "Click <b>Batch</b> on <b>5101</b>, <b>5121</b>, <b>5130</b> and <b>5170</b>. Leave 5131 out. (Added it by mistake? Click <b>Batched</b> and <b>Unbatch</b> it.)", at: ['[data-act="binv"][data-id="i5101"]', '[data-act="binv"][data-id="i5121"]', '[data-act="binv"][data-id="i5130"]', '[data-act="binv"][data-id="i5170"]', '[data-act="bunv"][data-id="i5131"]', '[data-act="bchip"][data-v="b"]'],
      done: function(X){ var b = bat1(X); return !!b && INV(X, "i5131").batchId !== b.id; } },
    { t: "Post it", do: "Click <b>Select a batch</b>, then <b>Post the selected batch</b>. Posting makes the accounting entries and locks the invoices. Until then they stay Pending and don't count in reports.", at: ['[data-act="bpost"]', '[data-act="bmenu"]'], done: function(X){ var b = bat1(X); return !!b && b.status === "Posted"; } },
    { t: "Export it", do: "Click <b>Export to QuickBooks</b>. Once a batch is exported it can't be undone: a fix after that needs an adjustment invoice.", at: '[data-act="bexport"]', done: function(X){ var b = bat1(X); return !!b && !!b.exported; } }],
  kcSetup: function(h){ day4(h, "Friday 3:00 PM", 4); week(h); var b = h.mkBatch(h.state, { name: "12/18 Plumbing Service invoices", status: "Posted", exported: true, d: 4 });
    h.state.invoices.forEach(function(v){ if(wkInv.indexOf(v.id) >= 0){ v.batchId = b.id; v.batch = "#" + b.num + " " + b.name; v.posted = true; v.exported = true; } });
    fixInv(h, "i5120", { job: "j1009", c: "c-wal", l: "l-wal", tech: "danny", bu: "HVAC - Service", items: [["Furnace repair: igniter replaced", 1, 285], ["Dispatch Fee", 1, 79]], summary: "Replaced the igniter.", sent: true, review: "Reviewed", d: 0 });
    fixPay(h, "p804", { c: "c-wal", type: "Visa", amount: 364, applied: [{ inv: "i5120", amt: 364 }], bu: "HVAC - Service", d: 4 }); saved(h); },
  kcSteps: [{ t: "This week's payments", do: "Batch, post and export the payments whose invoices are posted.", at: '[data-nav="batch"]', done: function(X){ return newBat(X).some(function(b){ return b.exported && (X.S.pays || []).some(function(p){ return p.batchId === b.id; }); }); } }],
  kcCheck: function(X){ var nb = newBat(X), b = nb.filter(function(x){ return ["p801", "p802", "p803"].every(function(id){ return PAY(X, id).batchId === x.id; }); })[0] || nb.filter(function(x){ return (X.S.pays || []).some(function(p){ return p.batchId === x.id; }); }).pop() || {};
    return [[["p801", "p802", "p803"].every(function(id){ return !!b.id && PAY(X, id).batchId === b.id; }), "Maya's check, Mr. Nguyen's cash and Harbor Landing's check in one new batch"], [b.status === "Posted", "Batch posted"], [!!b.exported, "Batch exported"], [!PAY(X, "p804").batchId, "Mrs. Walsh's payment left out (her invoice isn't posted yet)"]]; } };

/* M5-2: build the bank deposit */
var slipDep = function(X, ids){ return DEP(X).filter(function(d){ var ps = (X.S.pays || []).filter(function(p){ return p.deposit === d.id; }).map(function(p){ return p.id; }); return ps.length === ids.length && ids.every(function(id){ return ps.indexOf(id) >= 0; }); })[0] || null; };
var slip1 = ["p801", "p802", "p803"];
G["tm5-2"] = { start: "calls", setup: function(h){ day4(h, "Friday 3:30 PM", 4); week(h);
    fixJob(h, "j1060", 1060, { c: "c-maya", l: "l-maya", type: "Water Heater - Install", bu: "Plumbing - Install", day: "Tue", win: "10-12", tech: "mike", status: "Done", summary: "Install: Water Heater 50 gal - Better." });
    fixInv(h, "i5160", { job: "j1060", c: "c-maya", l: "l-maya", tech: "mike", bu: "Plumbing - Install", items: h.ESTTPL[1].items, summary: "Water Heater 50 gal - Better, sold.", sent: true, review: "Reviewed", d: 1 });
    fixPay(h, "p805", { c: "c-maya", type: "Visa", amount: 500, applied: [{ inv: "i5160", amt: 500 }], bu: "Plumbing - Install", memo: "Deposit by phone", d: 1 }); saved(h); },
  steps: [nav("deposits", "Bank Deposits"),
    { t: "Create Deposit", do: "Click <b>Create Deposit</b>.", at: '[data-act="dnew"]', done: function(X){ return !!D4g(X).dn || DEP(X).length > 0; } },
    { t: "Name, account, date", do: "Deposit Name <b>12/18 checks and cash</b>. Bank Account <b>BCB Operating (x4417)</b>. Keep today's date, <b>12/18/2026</b>. Click <b>Create Deposit</b>.", at: ['[data-act="dcreate"]', '[data-f="d4.dn.bank"]', '[data-f="d4.dn.name"]'], done: function(X){ return DEP(X).length > 0; } },
    nav("custpay", "Customer Payments"),
    { t: "Tick what's on the slip", do: "Your slip has three: Maya's check <b>2217</b> ($79), Mr. Nguyen's <b>cash</b> ($185) and Harbor Landing's check <b>10467</b> ($420). Tick those three. Not Maya's $500 Visa: card payments reach the bank on their own.", at: ['[data-f="d4.cps.p805"]:checked', '[data-f="d4.cps.p801"]:not(:checked)', '[data-f="d4.cps.p802"]:not(:checked)', '[data-f="d4.cps.p803"]:not(:checked)', '[data-nav="custpay"]'],
      done: function(X){ var t = (D4g(X).cps) || {}; return slip1.every(function(id){ return t[id] || !!PAY(X, id).deposit; }) && !t.p805 && !PAY(X, "p805").deposit; } },
    { t: "Add to Deposit", do: "Click <b>Actions</b> &gt; <b>Add to Deposit</b>, pick <b>12/18 checks and cash</b> and click <b>Add</b>. (If Maya's $500 Visa got in, open the deposit and click <b>Remove</b> on it.)", at: ['[data-act="dprm"][data-id="p805"]', '[data-f="d4.cps.p805"]:checked', '[data-act="cpaddgo"]', '[data-act="cpadd"]', '[data-act="cpmenu"]', '[data-go^="deposit/"]', '[data-nav="deposits"]'], done: function(X){ return slip1.every(function(id){ return !!PAY(X, id).deposit; }) && !PAY(X, "p805").deposit; } },
    { t: "Check it, mark it deposited", do: "Open <b>Bank Deposits</b> and click <b>12/18 checks and cash</b>. Total <b>$684.00</b>, 3 payments: it matches the slip. Click <b>Actions</b> &gt; <b>Mark as Deposited</b>.", at: ['[data-act="dpdone"]', '[data-act="dpmenu"]', '[data-go^="deposit/"]', '[data-nav="deposits"]'], done: function(X){ var d = slipDep(X, slip1); return !!d && d.status === "Deposited"; } }],
  kcSetup: function(h){ day4(h, "Friday 4:00 PM", 4); week(h); var S = h.state; S.deposits.push({ id: "dp1", num: 1, name: "12/17 checks and cash", bank: "BCB Operating (x4417)", date: "12/17/2026", status: "Deposited", reviewed: true, by: "Pat Rivera" }); S.nextDep = 2;
    S.pays.forEach(function(p){ if(slip1.indexOf(p.id) >= 0) p.deposit = "dp1"; });
    var w = S.customers.filter(function(c){ return c.id === "c-wal"; })[0];
    fixInv(h, "i5120", { job: "j1009", c: "c-wal", l: "l-wal", tech: "danny", bu: "HVAC - Service", items: [["Furnace repair: igniter replaced", 1, 285], ["Dispatch Fee", 1, 79]], sent: true, review: "Reviewed", d: 0 });
    fixInv(h, "i5142", { job: "j1010", c: "c-for", l: "l-for", tech: "danny", bu: "HVAC - Service", items: [["Maintenance visit and capacitor", 1, 320]], sent: true, review: "Reviewed", d: 0 });
    fixInv(h, "i5141", { job: "j1011", c: "c-ali", l: "l-ali", tech: "danny", bu: "HVAC - Service", items: [["Thermostat replaced", 1, 210]], sent: true, review: "Reviewed", d: 0 });
    fixPay(h, "p811", { c: "c-wal", type: "Check", check: "3301", amount: 364, applied: [{ inv: "i5120", amt: 364 }], bu: "HVAC - Service", d: 4 });
    fixPay(h, "p812", { c: "c-for", type: "Cash", amount: 320, applied: [{ inv: "i5142", amt: 320 }], bu: "HVAC - Service", d: 4 });
    fixPay(h, "p813", { c: "c-gre", type: "Check", check: "118", amount: 165, applied: [{ inv: "i5130", amt: 165 }], d: 4 });
    fixPay(h, "p814", { c: "c-ali", type: "AMEX", amount: 210, applied: [{ inv: "i5141", amt: 210 }], bu: "HVAC - Service", d: 4 }); saved(h); },
  kcSteps: [{ t: "Today's slip: $849", do: "Build the deposit for the slip, check it, mark it deposited.", at: '[data-nav="deposits"]', done: function(X){ return DEP(X).some(function(d){ return d.status === "Deposited"; }); } }],
  kcCheck: function(X){ var ok = slipDep(X, ["p811", "p812", "p813"]), d = ok || DEP(X).filter(function(x){ return (X.S.pays || []).some(function(p){ return p.deposit === x.id; }); }).pop() || DEP(X).pop() || {}; return [[!!ok, "Exactly the three slip payments in one new deposit (no card payment)"], [/Operating/.test(d.bank || ""), "Bank Account: BCB Operating"], [d.status === "Deposited", "Marked as Deposited"]]; } };

/* M5-3: review timesheets and fix a short day */
G["tm5-3"] = { start: "calls", setup: function(h){ day4(h, "Friday 4:00 PM", 4); var T = h.state.ts.carlos;
    T.Wed = { en: [{ s: 480, e: 720, act: "Working", job: "1006", memo: "" }, { s: 780, e: 900, act: "Working", job: "1004", memo: "" }], jt: ["Job #1006 (Mr. Lee): arrived 8:00 AM, done 12:00 PM", "Job #1004 (Harbor Landing): arrived 1:00 PM, done 5:00 PM"] };
    h.state.payroll.danny.status = "Manager Approved"; saved(h); },
  steps: [nav("payroll", "Payroll Dashboard"),
    { t: "Find Carlos", do: "On the <b>Pending</b> tab, Carlos shows 38.00 hours. Click <b>View Actions</b> on his row.", at: '[data-act="pvopen"][data-id="carlos"]', done: function(X){ return D4g(X).pv === "carlos" || X.route() === "ts/carlos" || TSH(X, "carlos", "Wed") >= 8; } },
    { t: "Edit Timesheets", do: "Click <b>Edit Timesheets</b>.", at: ['[data-go="ts/carlos"]', '[data-act="pvopen"][data-id="carlos"]'], done: function(X){ return X.route() === "ts/carlos" || TSH(X, "carlos", "Wed") >= 8; } },
    { t: "Check Wednesday against the job", do: "Wednesday shows 6 hours. The job times say Harbor Landing ran <b>1:00 to 5:00 PM</b>, but his entry stops at 3:00. Click the <b>pencil</b> on the 1:00 PM entry. (Approved Carlos too early? Go to the <b>Manager Approved</b> tab, click <b>View Actions</b> on Carlos, then <b>Undo Approval</b>.)", at: ['[data-act="teedit"][data-id="carlos"][data-day="Wed"][data-i="1"]', '[data-act="prundo"][data-id="carlos"]', '[data-act="pvopen"][data-id="carlos"]', '[data-act="prtab"][data-v="Manager Approved"]', '[data-go="ts/carlos"]', '[data-nav="payroll"]'], done: function(X){ return (D4g(X).te || {}).day === "Wed" || TSH(X, "carlos", "Wed") >= 8; } },
    { t: "Fix the end time", do: "Set <b>End Time</b> to <b>5:00 PM</b>. Memo: <b>Stayed late to finish supply lines, per job times</b>. Click <b>Save</b>. Wednesday is now 8 hours.", at: ['[data-act="tesave"]', '[data-f="d4.te.e"]', '[data-act="teedit"][data-id="carlos"][data-day="Wed"][data-i="1"]'], done: function(X){ return Math.abs(TSH(X, "carlos", "Wed") - 8) < 0.01; } },
    { t: "Approve it", do: "Click <b>Back to Payroll Dashboard</b>, <b>View Actions</b> on Carlos, then <b>Approve by Manager</b>. Then <b>Send To Employee</b>, if that's your company's order.", at: ['[data-act="prapprove"][data-id="carlos"]', '[data-act="pvopen"][data-id="carlos"]', '[data-act="prtab"][data-v="Pending"]', '[data-go="payroll"]'], done: function(X){ return PR(X, "carlos").status === "Manager Approved"; } }],
  kcSetup: function(h){ day4(h, "Friday 4:00 PM", 4); var T = h.state.ts.mike;
    T.Thu = { en: [{ s: 480, e: 1200, act: "Working", job: "", memo: "" }], jt: ["Job #1043: arrived 8:00 AM, done 10:00 AM", "Job #1044: arrived 10:15 AM, done 12:00 PM", "Job #1045: arrived 12:30 PM, done 3:00 PM"] };
    h.state.payroll.danny.status = "Manager Approved"; saved(h); },
  kcSteps: [{ t: "Mike's Thursday", do: "Fix it to match the job times, then approve his payroll.", at: '[data-nav="payroll"]', done: function(X){ return PR(X, "mike").status === "Manager Approved"; } }],
  kcCheck: function(X){ var t = TSH(X, "mike", "Thu"); return [[t >= 6.5 && t <= 7.01, "Thursday ends at 3:00 PM, the last job time (7 hours, or 6.5 with a meal break)"], [PR(X, "mike").status === "Manager Approved", "Mike's payroll approved by manager"], [PR(X, "carlos").status === "Pending", "Nobody else approved by mistake"]]; } };

/* M5-5: a new CSR starts, another left: logins */
var jen = function(X){ return EMPN(X, /^jenna moore$/i); };
G["tm5-5"] = { start: "calls", setup: function(h){ day4(h, "Friday 4:30 PM", 4); saved(h); },
  steps: [{ t: "Open Settings", do: "Click the <b>Settings</b> gear at the top right.", at: '[data-go="tools"]', done: function(X){ return /^(tools|employees|emp\/)/.test(X.route()) || !!jen(X); } },
    { t: "People > Employees", do: "In the Settings menu, under <b>People</b>, click <b>Employees</b>.", at: '[data-nav="employees"]', done: function(X){ return /^(employees|emp\/)/.test(X.route()) || !!jen(X); } },
    { t: "Add the new CSR", do: "Click <b>Add</b>.", at: '[data-act="empadd"]', done: function(X){ return !!D4g(X).ea || !!jen(X); } },
    { t: "Her details", do: "Name <b>Jenna Moore</b>. Position <b>Customer Service Rep</b>. Role <b>CSR</b>. Email <b>jenna.moore@bcbplumbing.example.com</b> (her own, never a shared one). Username <b>jmoore</b>. Click <b>Save Changes</b>.", at: ['[data-act="empsave"]', '[data-f="d4.ee.name"]'], done: function(X){ return !!jen(X); } },
    { t: "Send the invite", do: "Tick <b>Jenna Moore</b>, then <b>Actions</b> &gt; <b>Send Account Invite</b>. She sets her own password from the email.", at: ['[data-act="empinv"]', '[data-f="d4.es.e7"]:not(:checked)', '[data-act="empmenu"]'], done: function(X){ var e = jen(X); return !!e && e.login === "Invite sent"; } },
    { t: "End the leaver's access", do: "Kayla left today. Click <b>Kayla Reed</b>, then <b>Edit</b>, <b>Profile Actions</b> &gt; <b>Deactivate employee</b>, and <b>Save Changes</b>. Do it the day they leave.", at: ['[data-act="empsave2"][data-id="e3"][data-pending]', '[data-act="empdeact"][data-id="e3"]', '[data-act="emppa"][data-id="e3"]', '[data-act="empedit"][data-id="e3"]', '[data-go="emp/e3"]', '[data-nav="employees"]'], done: function(X){ return EMP(X, "e3").active === false; } }],
  kcSetup: function(h){ day4(h, "Friday 4:30 PM", 4); saved(h); },
  kcSteps: [{ t: "Luis in, Dan out", do: "Give Luis his own login and end Dan's access.", at: '[data-go="tools"]', done: function(X){ var l = EMPN(X, /^luis romero$/i); return !!l && l.login === "Invite sent" && (X.S.emps || []).some(function(e){ return !e.active; }); } }],
  kcCheck: function(X){ var l = EMPN(X, /^luis romero$/i) || {}; return [[l.role === "Dispatcher", "Luis added with the Dispatcher role"], [/luis/i.test(l.email || ""), "His own email, not a shared one"], [l.login === "Invite sent", "Account invite sent"], [EMP(X, "e5").active === false, "Dan Price deactivated"], [(X.S.emps || []).filter(function(e){ return !e.active; }).length === 1, "Nobody else deactivated"]]; } };

/* M5-6: order the water heater on a purchase order */
var has = function(p, code){ return !!p && (p.items || []).some(function(it){ return it.code === code; }); };
var po60 = function(X){ return POS(X, "j1060").filter(function(p){ return has(p, "WH50HE") && has(p, "EXP2"); })[0] || null; };
G["tm5-6"] = { start: "calls", setup: function(h){ day4(h, "Monday 3:00 PM", 0); mayaDiag(h, true);
    fixJob(h, "j1060", 1060, { c: "c-maya", l: "l-maya", type: "Water Heater - Install", bu: "Plumbing - Install", day: "Tue", win: "10-12", tech: "mike", status: "Scheduled", summary: "Install: Water Heater 50 gal - Better (high-efficiency heater and expansion tank)." }); saved(h); },
  steps: [{ t: "Open Purchase Orders", do: "Click <b>Purchase Orders</b> in the left menu (under Purchasing). Or open the install job and use <b>Job Actions</b> &gt; <b>Purchase Order</b>.", at: '[data-nav="pos"]', done: function(X){ return /^po/.test(X.route()) || seen(X, /^pos/) || !!po60(X); } },
    { t: "Create New", do: "Click <b>Create New</b>.", at: '[data-act="ponew"]', done: function(X){ return X.route() === "po-new" || !!po60(X); } },
    { t: "Tie it to the job", do: "<b>PO Source</b> stays <b>Job</b>. In <b>Job #</b>, pick <b>#1060 Maya Torres, Water Heater - Install</b>. Business Unit and Technician fill in from the job.", at: '[data-f="d4.po.job"]', done: function(X){ return (D4g(X).po || {}).job === "j1060" || !!po60(X); } },
    { t: "Vendor and where it goes", do: "Vendor <b>Riverside Plumbing Supply</b>. Inventory Location <b>Main Warehouse</b>. Ship To <b>Main Warehouse</b>. Required By <b>12/14/2026</b>, so it's at the warehouse before Tuesday's install.", at: ['[data-f="d4.po.vendor"]', '[data-act="ponew"]'], done: function(X){ var P = D4g(X).po || {}; return (!!P.vendor && !!P.inv && !!P.shipto) || !!po60(X); } },
    { t: "Add the items", do: "Pick <b>50 gal gas water heater (high efficiency)</b> and click <b>Add Item</b>. Then the <b>Expansion tank</b>: the Better option has one. Qty 1 each.", at: ['[data-act="poitem"]', '[data-f="d4.po.add"]', '[data-act="ponew"]'], done: function(X){ var P = D4g(X).po || {}; return (has(P, "WH50HE") && has(P, "EXP2")) || !!po60(X); } },
    { t: "Create", do: "Check the total ($1,242.00 with both items), then click <b>Create</b>. (Created one without both items? Click <b>Create New</b> and make it again with the heater and the tank.) The PO is Pending, and its cost now shows on Maya's install job.", at: ['[data-act="pocreate"]:not([data-v])', '[data-act="ponew"]'], done: function(X){ return !!po60(X); } },
    { t: "Send it to the vendor", do: "On the <b>Pending</b> tab, tick the PO and click <b>Send PO</b>. When the heater arrives, someone receives the PO and ServiceTitan makes the bill.", at: ['[data-f^="d4.pos."]:not(:checked)', '[data-act="posend"]'], done: function(X){ var p = po60(X); return !!p && p.status === "Sent"; } }],
  kcSetup: function(h){ day4(h, "Monday 3:00 PM", 0); hlaB(h, { sold: true }); saved(h); },
  kcSteps: [{ t: "Carlos's repipe parts", do: "Order the PEX pipe and fittings for the Building B repipe on a PO tied to that job, and send it.", at: '[data-nav="pos"]', done: function(X){ return (X.S.pos || []).some(function(p){ return p.status === "Sent"; }); } }],
  kcCheck: function(X){ var all = X.S.pos || [], p = all.filter(function(x){ return x.jobId === "j1050" && x.status === "Sent" && has(x, "PEX34") && has(x, "PEXF"); })[0] || all.filter(function(x){ return x.jobId === "j1050" && x.status === "Sent"; }).pop() || all.filter(function(x){ return x.jobId === "j1050"; }).pop() || all.slice(-1)[0]; return [[!!p && p.jobId === "j1050", "PO tied to Job #1050 (the Building B repipe)"], [has(p, "PEX34") && has(p, "PEXF"), "PEX pipe and fittings on it"], [!!p && !p.items.some(function(it){ return /^WH|^TK/.test(it.code); }), "No water heater ordered by mistake"], [!!p && p.status === "Sent", "Sent to the vendor"]]; } };

/* M7-1: sell Maya the BCB Care Club */
var mm = function(X){ return MEM(X, "c-maya"); };
var mmPaid = function(X){ var m = mm(X); return !!m && PAYS(X, m.inv).length > 0; };
G["tm7-1"] = { kcStart: "calls", start: "customer/c-maya", setup: function(h){ day4(h, "Friday 11:00 AM", 4); mayaDiag(h, true); saved(h); },
  steps: [{ t: "Memberships", do: "On Maya's record, scroll to <b>Memberships</b> and click <b>Sell Membership</b>.", at: '[data-act="msopen"]', done: function(X){ return !!D4g(X).ms || !!mm(X); } },
    { t: "Business unit and the plan", do: "Business Unit <b>Plumbing - Service</b>. Membership Sale Task <b>BCB Care Club - Monthly</b>. Duration / Billing fills in: 12 months at $15 a month.", at: ['[data-f="d4.ms.task"]', '[data-f="d4.ms.bu"]'], done: function(X){ var M = D4g(X).ms || {}; return (!!M.bu && !!M.task) || !!mm(X); } },
    { t: "Where it applies", do: "Maya has one home, so keep <b>This location</b> for the discount and for the recurring service. Click <b>Create</b>. The membership starts right away.", at: '[data-act="mscreate"]', done: function(X){ return !!mm(X); } },
    { t: "Take the first month", do: "The sale invoice opens. Click <b>Collect and apply payment</b>, pick <b>Visa</b> (her card), Amount <b>15</b>, and <b>Save</b>.", at: ['[data-act="paysave"]:not([data-v])', '[data-f="d3.pay.type"]', '[data-act="ivact"][data-v="pay"]'], done: mmPaid }],
  kcSetup: function(h){ day4(h, "Friday 11:00 AM", 4); var a = h.state.customers.filter(function(c){ return c.id === "c-ana"; })[0]; a.locations.push(L("l-ana3", "9 Pine Road", "92501", { name: "Pine Rd rental" })); saved(h); },
  kcSteps: [{ t: "Ana's Care Club", do: "Sell it so the discount and the yearly visits cover all three of her addresses.", at: '[data-nav="customers"]', done: function(X){ return (X.S.mems || []).length > 0; } }],
  kcCheck: function(X){ var m = MEM(X, "c-ana") || (X.S.mems || []).slice(-1)[0] || {}; return [[m.c === "c-ana", "Care Club sold to Ana"], [m.disc === "all", "Discount: All locations"], [m.rec === "all", "Recurring service: All locations"]]; } };

/* M7-2: book this month's member visits */
function members(h){ var S = h.state, add = function(o){ var n = S.nextRse++; S.rses.push(Object.assign({ id: "r" + n, fu: [], fuDate: "", name: "Care Club Yearly Plumbing Inspection", bu: "Plumbing - Service", type: "Plumbing Inspection", campaign: "Repeat Customer", tech: "" }, o)); };
  addMaya(h); S.mems.push({ id: "m1", c: "c-maya", l: "l-maya", name: "BCB Care Club", task: "cc-mo", bu: "Plumbing - Service", disc: "this", rec: "this", bill: "12 months, billed monthly: $15.00 a month", start: -361, status: "Active", inv: "" }); S.nextMem = 2;
  add({ c: "c-maya", l: "l-maya", d: 2, tech: "mike" });
  add({ c: "c-kim", l: "l-kim", d: 10, name: "Care Club AC Tune-Up", bu: "HVAC - Service", type: "Maintenance Visit", tech: "danny" });
  add({ c: "c-lee", l: "l-lee", d: 3, bu: "", tech: "carlos" }); }
var r1 = function(X){ return RSE(X, "r1"); };
G["tm7-2"] = { start: "calls", setup: function(h){ day4(h, "Monday 9:00 AM", 0); members(h); saved(h); },
  steps: [nav("rse", "Recurring Service Events"),
    { t: "Call her first, and note it", do: "Maya joined the Care Club last December, and her yearly inspection is due <b>12/16/2026</b>. In real life you call two to three weeks ahead (here, just add the note). Click her row's <b>three dots</b> &gt; <b>Add Follow Up</b>, write <b>12/14 called Maya, she wants Wednesday morning</b>, and <b>Save</b>. ServiceTitan doesn't record outbound calls on its own.", at: ['[data-act="rsefusave"]', '[data-act="rsefu"][data-id="r1"]', '[data-act="rsemenu"][data-id="r1"]', '[data-nav="rse"]'], done: function(X){ return r1(X).fu.length > 0 || !!r1(X).jobId; } },
    { t: "Book Job", do: "Click her row's <b>three dots</b> &gt; <b>Book Job</b>.", at: ['[data-act="rsebook"][data-id="r1"]', '[data-act="rsemenu"][data-id="r1"]'], done: function(X){ return (B(X) || {}).fromRse === "r1" || !!r1(X).jobId; } },
    { t: "A day and a window", do: "Job Type, Business Unit and Mike are filled in from the recurring service. (The practice copy keeps this week's dates.) Set <b>Start Date</b> to <b>Wed, Dec 16</b>, click <b>Get Availability</b> and pick <b>8 to 10 AM</b>.", at: ['[data-act="slot"][data-d="Wed"][data-w="8-10"]', '[data-act="avail"]', '[data-f="booking.job.day"]'], done: function(X){ var j = BJ(X); return (j.day === "Wed" && !!j.win) || !!r1(X).jobId; } },
    { t: "Book it", do: "Click <b>Book job</b>. It's booked as her recurring service, so the visit counts against what she's owed.", at: '[data-act="book"]', done: function(X){ return !!r1(X).jobId; } }],
  kcSetup: function(h){ day4(h, "Monday 9:00 AM", 0); members(h); saved(h); },
  kcSteps: [{ t: "Mr. Lee's inspection", do: "It's Not Bookable. Fix what's missing, then book it for Thursday with Carlos.", at: '[data-nav="rse"]', done: function(X){ return !!RSE(X, "r3").jobId || jobs(X, function(j){ return j.customerId === "c-lee"; }).length > 0; } }],
  kcCheck: function(X){ var r = RSE(X, "r3"), j = jobI(X, r.jobId || "") || { appts: [{}] }, a = j.appts[0] || {}; return [[r.bu === "Plumbing - Service", "Missing Business Unit filled in (Plumbing - Service)"], [!!j.id, "Booked from the recurring service event"], [a.day === "Thu" && !!a.win, "Thursday, with a window"], [a.tech === "carlos", "Carlos"]]; } };

/* The left menu groups fold up (as in ServiceTitan). If a group is folded, the orange box falls back to the group heading. */
var NAVG = { calls: "jb", bookings: "jb", shifts: "sc", dispatch: "dp", leads: "fu", unsold: "fu", rse: "fu", reports: "rp", customers: "cr", invoices: "ac", ar: "ac", batch: "ac", custpay: "ac", deposits: "ac", pos: "pu", payroll: "pr" };
var withNavg = function(at){ var list = Array.isArray(at) ? at : [at], out = [];
  list.forEach(function(s){ out.push(s); var m = /^\[data-nav="(\w+)"\]$/.exec(s); if(m && NAVG[m[1]]) out.push('[data-act="navg"][data-v="' + NAVG[m[1]] + '"]'); });
  return out.length === 1 ? out[0] : out; };
Object.keys(G).forEach(function(k){ ["steps", "kcSteps"].forEach(function(f){ (G[k][f] || []).forEach(function(s){ if(s.at) s.at = withNavg(s.at); }); }); });
window.ST_GUIDES = G;
window.ST_BASE = function(H){ var S = H.state; return { jobs: S.jobs.map(function(j){ return j.id; }), cust: S.customers.length, batches: (S.batches || []).map(function(b){ return b.id; }), deps: (S.deposits || []).map(function(d){ return d.id; }) }; };
})();
