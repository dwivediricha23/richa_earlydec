// Small shared helpers: HTML escaping and safe browser storage.
window.esc = function (s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
};

window.Store = (function () {
  var mem = {};
  var has = false;
  try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); has = true; } catch (e) {}
  return {
    get: function (k) {
      try { var v = has ? localStorage.getItem(k) : mem[k]; return v ? JSON.parse(v) : null; } catch (e) { return null; }
    },
    set: function (k, v) {
      var s = JSON.stringify(v);
      if (has) { try { localStorage.setItem(k, s); return; } catch (e) {} }
      mem[k] = s;
    },
    del: function (k) {
      if (has) { try { localStorage.removeItem(k); } catch (e) {} }
      delete mem[k];
    }
  };
})();
