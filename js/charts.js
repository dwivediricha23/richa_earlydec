// Small chart helpers. Horizontal bars are plain HTML (easy to read on a phone).
// The line chart is SVG with a viewBox, so it scales to any width.
window.Charts = (function () {
  var esc = window.esc;

  // rows: [{label, value, cls}]  opts: {max, target, unit, stack}
  function hbars(el, rows, opts) {
    opts = opts || {};
    var max = opts.max || 100, unit = opts.unit === undefined ? "%" : opts.unit;
    var html = '<div class="hb' + (opts.stack ? " stack" : "") + '" role="list">';
    rows.forEach(function (r) {
      html += '<div class="hb-row" role="listitem">' +
        '<div class="hb-label">' + esc(r.label) + "</div>" +
        '<div class="hb-track"><div class="hb-fill ' + (r.cls || "") + '" data-w="' + Math.min(100, (r.value / max) * 100) + '"></div>' +
        (opts.target != null ? '<div class="hb-target" style="left:' + (opts.target / max) * 100 + '%" title="Example target ' + opts.target + unit + '"></div>' : "") +
        "</div>" +
        '<div class="hb-val">' + r.value + unit + "</div></div>";
    });
    el.innerHTML = html + "</div>";
    setTimeout(function () {
      el.querySelectorAll(".hb-fill").forEach(function (f) { f.style.width = f.getAttribute("data-w") + "%"; });
    }, 30);
  }

  // series: [{name, values, color, dash}]
  function line(el, labels, series, opts) {
    opts = opts || {};
    var W = 340, H = 230, L = 34, R = 44, T = 14, B = 28;
    var all = [];
    series.forEach(function (s) { all = all.concat(s.values); });
    var lo = Math.max(0, Math.floor((Math.min.apply(null, all) - 5) / 20) * 20), hi = 100;
    function X(i) { return L + (W - L - R) * i / (labels.length - 1); }
    function Y(v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); }
    var s = '<svg class="line" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.label || "Line chart") + '">';
    for (var i = 0; i <= 4; i++) {
      var v = lo + (hi - lo) * i / 4, y = Y(v);
      s += '<line class="gl" x1="' + L + '" x2="' + (W - R + 6) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(v) + "</text>";
    }
    if (opts.target != null) {
      var ty = Y(opts.target);
      s += '<line x1="' + L + '" x2="' + (W - R + 6) + '" y1="' + ty + '" y2="' + ty + '" stroke="#14231a" stroke-dasharray="2 3"/><text x="' + (W - R + 8) + '" y="' + (ty + 4) + '">target</text>';
    }
    labels.forEach(function (lb, i) { s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(lb) + "</text>"; });
    var endY = [];
    series.forEach(function (se) {
      var pts = se.values.map(function (v, i) { return X(i) + "," + Y(v); }).join(" ");
      s += '<polyline fill="none" stroke="' + se.color + '" stroke-width="3"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : "") + ' points="' + pts + '"/>';
      se.values.forEach(function (v, i) { s += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.5" fill="' + se.color + '"><title>' + esc(se.name) + " " + labels[i] + ": " + v + "%</title></circle>"; });
      var last = se.values.length - 1, ly = Y(se.values[last]) + 4;
      endY.forEach(function (o) { if (Math.abs(o - ly) < 13) ly = o + 13; });
      endY.push(ly);
      s += '<text x="' + (X(last) + 8) + '" y="' + ly + '" style="fill:' + se.color + ';font-weight:700">' + se.values[last] + "%</text>";
    });
    s += "</svg>";
    var legend = '<div class="legend">';
    series.forEach(function (se) {
      legend += '<span><svg width="26" height="10" aria-hidden="true"><line x1="0" y1="5" x2="26" y2="5" stroke="' + se.color + '" stroke-width="3"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : "") + "/></svg> " + esc(se.name) + "</span>";
    });
    el.innerHTML = s + legend + "</div>";
  }

  return { hbars: hbars, line: line };
})();
