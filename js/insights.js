// Insights: a five-step story from numbers to a recommendation, plus a live "needs" chart.
(function () {
  "use strict";
  var D = window.DATA, C = window.CONFIG, S = window.Store, Ch = window.Charts, esc = window.esc;
  var T = D.target, STEPS = 5;
  var state = { m: "training", step: 0 };
  var stage = document.getElementById("stage");

  function key(m) { return m === "training" ? "trained" : "attested"; }
  function groups(m) {
    return D.groups.map(function (g) {
      var d = g[key(m)];
      return { name: g.name, n: g.n, done: d, open: g.n - d, value: Math.round(100 * d / g.n) };
    });
  }
  function totals(gs) {
    var n = 0, d = 0;
    gs.forEach(function (g) { n += g.n; d += g.done; });
    return { n: n, done: d, open: n - d, value: Math.round(100 * d / n) };
  }
  var DID = { training: "completed training", attestation: "completed their attestation" };

  var STEP_TITLES = ["Where we are", "Where the gap is", "Is it getting better?", "Why people are stuck", "What to do next"];

  function step1(gs, tot) {
    var atTarget = gs.filter(function (g) { return g.value >= T; }).length;
    var html = '<div class="kpis">' +
      '<div class="kpi"><b>' + tot.value + '%</b><span>' + DID[state.m] + "</span></div>" +
      '<div class="kpi"><b>' + tot.n + "</b><span>people in scope</span></div>" +
      '<div class="kpi"><b>' + T + '%</b><span>example target</span></div>' +
      '<div class="kpi"><b>' + atTarget + " of " + gs.length + "</b><span>groups at target</span></div></div>" +
      '<div id="chart"></div><div class="legend"><span><i class="tgt"></i>Example target</span></div>';
    return { cap: tot.value + "% of " + tot.n + " people have " + DID[state.m] + ", against an example target of " + T + "%.", html: html,
      draw: function () { Ch.hbars(document.getElementById("chart"), gs.map(function (g) { return { label: g.name, value: g.value }; }), { target: T }); } };
  }

  function step2(gs, tot) {
    var sorted = gs.slice().sort(function (a, b) { return a.value - b.value; });
    var below = sorted.filter(function (g) { return g.value < T; });
    var a = sorted[0], b = sorted[1], openTwo = a.open + b.open;
    var cap = below.length + " of " + gs.length + " groups are below the " + T + "% target. " + a.name + " (" + a.value + "%) and " + b.name + " (" + b.value + "%) hold " +
      openTwo + " of the " + tot.open + " people still to finish.";
    return { cap: cap, html: '<div id="chart"></div><div class="legend"><span><i style="background:#b3261e"></i>Lowest two</span><span><i style="background:#d98e04"></i>Below target</span><span><i style="background:#1b6b3a"></i>At or above</span></div>',
      draw: function () {
        Ch.hbars(document.getElementById("chart"), sorted.map(function (g, i) {
          return { label: g.name, value: g.value, cls: i < 2 ? "bad" : (g.value < T ? "low" : "") };
        }), { target: T });
      } };
  }

  function step3() {
    var t = D.trend[state.m], o = t.overall, l = t.lowest, last = o.length - 1;
    var g0 = o[0] - l[0], g1 = o[last] - l[last];
    var gapWord = g1 > g0 ? "grew" : (g1 < g0 ? "shrank" : "stayed the same");
    var cap = "Overall rose from " + o[0] + "% to " + o[last] + "% since " + D.months[0] + ". " + t.lowestName + " rose from " + l[0] + "% to " + l[last] +
      "%, so the gap " + gapWord + " from " + g0 + " to " + g1 + " points.";
    return { cap: cap, html: '<div id="chart"></div>',
      draw: function () {
        Ch.line(document.getElementById("chart"), D.months,
          [{ name: "Overall", values: o, color: "#1b6b3a" }, { name: t.lowestName, values: l, color: "#b3261e", dash: "6 4" }],
          { target: T, label: "Monthly completion, overall and " + t.lowestName });
      } };
  }

  function step4() {
    var th = D.themes;
    return { cap: 'The most common reason in the sample feedback is "' + th[0].label + '" (' + th[0].pct + '%), followed by "' + th[1].label + '" (' + th[1].pct + "%).",
      html: '<div id="chart"></div>',
      draw: function () {
        Ch.hbars(document.getElementById("chart"), th.map(function (x, i) { return { label: x.label, value: x.pct, cls: i < 2 ? "low" : "" }; }), { stack: true, max: 40 });
      } };
  }

  function step5(gs, tot) {
    var sorted = gs.slice().sort(function (a, b) { return a.value - b.value; });
    var a = sorted[0], b = sorted[1], th = D.themes[0];
    var goal = Math.round(a.value + (T - a.value) / 2);
    var html = '<ol class="actions">' +
      "<li>Send a reminder to the owners in <b>" + esc(a.name) + "</b> and <b>" + esc(b.name) + "</b> this week. Copy their managers after 14 days.</li>" +
      "<li>Offer <b>" + esc(a.name) + "</b> a 30-minute live session, and share the 5-minute lessons from the Training path.</li>" +
      "<li>Fix the top feedback item: " + esc(th.fix) + "</li>" +
      "<li>Measure again in 4 weeks and report the change.</li></ol>" +
      '<p class="note">Illustrative goal: ' + esc(a.name) + " from " + a.value + "% to about " + goal + "% in 4 weeks. This is an example, to be agreed with the people involved.</p>";
    return { cap: "Four actions, in order. The decision for leadership is whether to approve the reminder and the session.", html: html, draw: function () {} };
  }

  function render() {
    var gs = groups(state.m), tot = totals(gs);
    var fn = [step1, step2, step3, step4, step5][state.step];
    var s = fn(gs, tot);
    stage.innerHTML = '<h2 id="stepTitle">' + STEP_TITLES[state.step] + '</h2><p class="cap">' + esc(s.cap) + "</p>" + s.html;
    s.draw();
    document.getElementById("stepNo").textContent = "Step " + (state.step + 1) + " of " + STEPS;
    document.getElementById("stepBar").style.width = ((state.step + 1) / STEPS * 100) + "%";
    document.getElementById("back").disabled = state.step === 0;
    document.getElementById("next").disabled = state.step === STEPS - 1;
    document.querySelectorAll(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-m") === state.m)); });
  }

  document.getElementById("next").onclick = function () { if (state.step < STEPS - 1) { state.step++; render(); } };
  document.getElementById("back").onclick = function () { if (state.step > 0) { state.step--; render(); } };
  document.querySelectorAll(".seg button").forEach(function (b) {
    b.onclick = function () { state.m = b.getAttribute("data-m"); render(); };
  });

  // ----- Needs chart (questionnaire answers roll up) -----
  var sel = document.getElementById("np"), needsEl = document.getElementById("needs"), noteEl = document.getElementById("needsNote");
  Object.keys(C.personas).forEach(function (k) {
    var o = document.createElement("option"); o.value = k; o.textContent = C.personas[k].name; sel.appendChild(o);
  });
  var saved = S.get("tp_v1");
  sel.value = saved && saved.persona && C.personas[saved.persona] ? saved.persona : "steward";

  function renderNeeds() {
    var pk = sel.value, qs = C.personas[pk].questions, base = D.needs[pk];
    var resp = (S.get("tp_responses_v1") || {})[pk];
    var mine = false, total = 0;
    var rows = qs.map(function (q) {
      var c = base[q.id].slice();
      if (resp && typeof resp[q.id] === "number" && resp[q.id] >= 0 && resp[q.id] <= 2) { c[resp[q.id]] += 1; mine = true; }
      var tot = c[0] + c[1] + c[2]; total = tot;
      return { label: q.short, value: Math.round(100 * c[0] / tot), cls: "" };
    });
    rows.sort(function (a, b) { return b.value - a.value; });
    rows[0].cls = "low";
    Ch.hbars(needsEl, rows, { stack: true, max: 100 });
    noteEl.textContent = "Share of " + C.personas[pk].name + " respondents who are new to each topic (" + total + " responses" + (mine ? ", including yours" : "") + "). Biggest gap: " +
      rows[0].label + " (" + rows[0].value + "%). " + (mine ? "" : "Complete the Training path for this role to add your own answers.");
  }
  sel.onchange = renderNeeds;

  render();
  renderNeeds();
})();

