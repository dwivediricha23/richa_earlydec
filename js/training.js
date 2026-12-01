// Training path: choose a role, answer four questions, get a personalised checklist.
(function () {
  "use strict";
  var C = window.CONFIG, S = window.Store, esc = window.esc;
  var app = document.getElementById("app");
  var KEY = "tp_v1", RKEY = "tp_responses_v1";

  function fresh() { return { persona: null, qi: 0, answers: {}, done: false, checked: {} }; }
  var state = S.get(KEY) || fresh();
  if (!state.persona || !C.personas[state.persona]) state = fresh();
  function save() { S.set(KEY, state); }
  function persona() { return C.personas[state.persona]; }
  function focusHead() { var h = app.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }

  function render() {
    if (!state.persona) renderPick();
    else if (!state.done) renderQuestion();
    else renderList();
  }

  function renderPick() {
    var h = '<h1>Choose your role</h1><p class="lead">These are example roles. Pick the closest one, then answer four short questions to get a checklist that fits you.</p><div class="grid2">';
    Object.keys(C.personas).forEach(function (k) {
      var p = C.personas[k];
      h += '<button type="button" class="choice" data-p="' + k + '"><b>' + esc(p.name) + "</b><span>" + esc(p.blurb) + "</span></button>";
    });
    app.innerHTML = h + "</div>";
    app.querySelectorAll("[data-p]").forEach(function (b) {
      b.onclick = function () { state = fresh(); state.persona = b.getAttribute("data-p"); save(); render(); focusHead(); };
    });
  }

  function renderQuestion() {
    var p = persona(), n = p.questions.length, q = p.questions[state.qi], cur = state.answers[q.id];
    var h = '<p class="mute">' + esc(p.name) + " | Question " + (state.qi + 1) + " of " + n + "</p>" +
      '<div class="bar" aria-hidden="true"><i style="width:' + (state.qi / n * 100) + '%"></i></div>' +
      "<h1>" + esc(q.q) + "</h1><p class=\"mute\">How familiar is this to you?</p>";
    C.levels.forEach(function (l) {
      h += '<button type="button" class="choice" data-l="' + l.id + '" aria-pressed="' + (cur === l.id) + '"><b>' + esc(l.label) + "</b></button>";
    });
    h += '<div class="steps"><button type="button" class="btn ghost" id="qb">Back</button></div>';
    app.innerHTML = h;
    app.querySelectorAll("[data-l]").forEach(function (b) {
      b.onclick = function () {
        state.answers[q.id] = parseInt(b.getAttribute("data-l"), 10);
        if (state.qi < n - 1) { state.qi++; }
        else {
          state.done = true;
          var all = S.get(RKEY) || {};
          all[state.persona] = state.answers;
          S.set(RKEY, all);
        }
        save(); render(); focusHead();
      };
    });
    document.getElementById("qb").onclick = function () {
      if (state.qi > 0) { state.qi--; } else { state = fresh(); }
      save(); render(); focusHead();
    };
  }

  function lists() {
    var req = C.common.slice(), rec = [], opt = [];
    persona().questions.forEach(function (q) {
      var it = { id: q.id, title: q.item.title, min: q.item.min, type: q.item.type };
      var lv = state.answers[q.id];
      if (lv === 0) req.push(it); else if (lv === 1) rec.push(it); else opt.push(it);
    });
    return { req: req, rec: rec, opt: opt };
  }
  function minutes(list) { return list.reduce(function (a, i) { return a + i.min; }, 0); }

  function section(key, title, cls, sub, items) {
    if (!items.length) return "";
    var h = '<section class="sec" data-sec="' + key + '"><h2>' + title + ' <span class="tag ' + cls + '">' + items.length + "</span></h2><p class=\"sub\">" + esc(sub) + "</p>";
    items.forEach(function (i) {
      var on = !!state.checked[i.id];
      h += '<label class="todo' + (on ? " done" : "") + '"><input type="checkbox" data-id="' + i.id + '"' + (on ? " checked" : "") + ">" +
        '<span class="t">' + esc(i.title) + '<span class="meta">' + esc(i.type) + " | " + i.min + " min</span></span></label>";
    });
    return h + "</section>";
  }

  function renderList() {
    var p = persona(), L = lists();
    var h = "<h1>Your checklist: " + esc(p.name) + "</h1>" +
      '<p class="lead">' + L.req.length + " required (about " + minutes(L.req) + " min), " + L.rec.length + " recommended, " + L.opt.length + " optional.</p>" +
      '<div class="card"><div id="prog" aria-live="polite"></div><div class="bar" aria-hidden="true"><i id="progBar"></i></div></div>' +
      section("req", "Required", "", "Your role needs these, plus anything marked \"new to me\".", L.req) +
      section("rec", "Recommended", "rec", "You said you know some of it. A refresh will help.", L.rec) +
      section("opt", "Optional refresher", "opt", "You said you are confident here.", L.opt) +
      '<p class="mute">Attestation: a periodic confirmation that you still hold your role. Your answers stay in this browser.</p>' +
      '<div class="steps noprint"><button type="button" class="btn ghost" id="redo">Change my answers</button><button type="button" class="btn ghost" id="print">Print or save</button></div>' +
      '<div class="steps noprint"><button type="button" class="btn ghost" id="reset">Start over</button><a class="btn" href="insights.html">See insights</a></div>';
    app.innerHTML = h;

    function progress() {
      var done = L.req.filter(function (i) { return state.checked[i.id]; });
      var left = minutes(L.req.filter(function (i) { return !state.checked[i.id]; }));
      document.getElementById("prog").textContent = done.length === L.req.length
        ? "All " + L.req.length + " required items done."
        : "Required: " + done.length + " of " + L.req.length + " done. About " + left + " min left.";
      document.getElementById("progBar").style.width = (done.length / L.req.length * 100) + "%";
    }
    progress();
    app.querySelectorAll("input[data-id]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var id = cb.getAttribute("data-id");
        if (cb.checked) state.checked[id] = true; else delete state.checked[id];
        cb.closest(".todo").classList.toggle("done", cb.checked);
        save(); progress();
      });
    });
    document.getElementById("redo").onclick = function () { state.done = false; state.qi = 0; save(); render(); focusHead(); };
    document.getElementById("reset").onclick = function () { state = fresh(); S.del(KEY); render(); focusHead(); };
    document.getElementById("print").onclick = function () { window.print(); };
  }

  render();
})();
