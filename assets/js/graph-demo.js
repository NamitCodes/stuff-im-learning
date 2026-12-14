// Step-through graph diagrams.
// A page writes <script type="application/json" class="graph-demo">{...}</script>;
// this file replaces each one with an SVG and Prev / Next buttons.
//
// Config:
//   title    text shown above the diagram
//   nodes    {"id": [x, y], ...}
//   edges    [["a", "b"], ["a", "b", bend], ...]  bend curves the edge (pixels)
//            ["a", "a", angle] is a self-loop drawn on that side (degrees, -90 = above)
//   initial  ["id"]   drawn amber
//   final    ["id"]   drawn with a double ring
//   box      true to draw nodes as wide boxes (for labels like "CPC")
//   steps    [{text, path, edges, alt, mark, cur}, ...]
//            path  ["1","2","3"]  a path, drawn edge by edge
//            edges [["1","2"]]    edges to highlight, drawn in the order given
//            alt   ["1","2","4"]  a second path, dashed orange (e.g. the path being toured)
//            mark  ["1","2"]      nodes shaded as visited
//            cur   "3"            the node being processed now
//            on    ["1","2"]      nodes shaded blue (e.g. still on the DFS stack)
//            tags  [["3","1","back"]]  colour an edge: tree, back, forward or cross
//            labels {"1": "1/8"}  small text under a node (overrides the top-level labels)
//   labels   {"1": "def y"}       small text under nodes for every step
//   labelPos where node labels go: "below" (default), "above", "right", "left",
//            or per node, e.g. {"1": "above", "3": "below"}
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP_MS = reduce ? 0 : 380;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function key(a, b) { return a + ">" + b; }
  function pathEdges(p) {
    var out = [];
    for (var i = 0; p && i + 1 < p.length; i++) out.push([p[i], p[i + 1]]);
    return out;
  }

  function build(script, idx) {
    var cfg;
    try { cfg = JSON.parse(script.textContent); }
    catch (err) { console.error("graph-demo: bad JSON", err); return; }

    var BOX = !!cfg.box, R = 17, BW = 30, BH = 15, PAD = BOX ? 40 : 38;
    var ids = Object.keys(cfg.nodes);
    var W = 0, H = 0;
    ids.forEach(function (id) {
      W = Math.max(W, cfg.nodes[id][0] + PAD);
      H = Math.max(H, cfg.nodes[id][1] + PAD);
    });
    cfg.edges.forEach(function (e) {   // make room for self-loops
      if (e[0] !== e[1]) return;
      var p = cfg.nodes[e[0]], t = (e[2] !== undefined ? e[2] : -90) * Math.PI / 180;
      W = Math.max(W, p[0] + Math.cos(t) * R * 3.4 + 12);
      H = Math.max(H, p[1] + Math.sin(t) * R * 3.4 + 12);
    });

    var fig = document.createElement("figure");
    fig.className = "graph-demo";
    if (cfg.title) {
      var t = document.createElement("div");
      t.className = "gd-title";
      t.textContent = cfg.title;
      fig.appendChild(t);
    }
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg.title || "graph" }, fig);
    svg.style.maxWidth = Math.round(W * 1.5) + "px";

    var defs = el("defs", {}, svg);
    ["base", "path", "alt"].forEach(function (k) {
      var m = el("marker", { id: "gd" + idx + "-" + k, viewBox: "0 0 10 10", refX: 9, refY: 5,
        markerUnits: "userSpaceOnUse", markerWidth: k === "base" ? 9 : 11, markerHeight: k === "base" ? 9 : 11,
        orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z", "class": "gd-arrow-" + k }, m);
    });

    // Distance from a node's centre to its border in direction (vx, vy).
    function clip(vx, vy) {
      if (!BOX) return R;
      var ax = Math.abs(vx) || 1e-9, ay = Math.abs(vy) || 1e-9, l = Math.hypot(vx, vy);
      return Math.min(BW / ax, BH / ay) * l;
    }

    var edgeSet = {};
    cfg.edges.forEach(function (e) { edgeSet[key(e[0], e[1])] = true; });

    var gBase = el("g", {}, svg), gAlt = el("g", {}, svg), gHi = el("g", {}, svg), gN = el("g", {}, svg);
    var edges = {};
    cfg.edges.forEach(function (e) {
      var a = e[0], b = e[1], A = cfg.nodes[a], B = cfg.nodes[b], d, lx, ly;
      if (a === b) {
        // Self-loop: a small loop on the side given by e[2], in degrees (default -90 = above).
        var ang = (e[2] !== undefined ? e[2] : -90) * Math.PI / 180, spread = 0.55;
        function at(t, r) { return [A[0] + Math.cos(t) * r, A[1] + Math.sin(t) * r]; }
        var s0 = at(ang - spread, R), f0 = at(ang + spread, R + 2);
        var c1 = at(ang - spread * 1.3, R * 3.1), c2 = at(ang + spread * 1.3, R * 3.1);
        d = "M" + s0[0] + "," + s0[1] + " C" + c1[0] + "," + c1[1] + " " + c2[0] + "," + c2[1] + " " + f0[0] + "," + f0[1];
        var far = at(ang, R * 3.1);
        lx = far[0]; ly = far[1] + 4;
      } else {
        var off = e[2] !== undefined ? e[2] : (edgeSet[key(b, a)] ? 16 : 0);
        var dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
        var cx = (A[0] + B[0]) / 2 - dy / len * off, cy = (A[1] + B[1]) / 2 + dx / len * off;
        var from = function (P, extra) {
          var vx = cx - P[0], vy = cy - P[1], l = Math.hypot(vx, vy), r = clip(vx, vy) + extra;
          return [P[0] + vx / l * r, P[1] + vy / l * r];
        };
        var s = from(A, 0), f = from(B, 2);
        d = "M" + s[0] + "," + s[1] + " Q" + cx + "," + cy + " " + f[0] + "," + f[1];
        // Put the edge's tag letter beside the edge, not on top of it.
        var qx = (A[0] + 2 * cx + B[0]) / 4, qy = (A[1] + 2 * cy + B[1]) / 4, side = off < 0 ? -1 : 1;
        lx = qx - dy / len * 11 * side; ly = qy + dx / len * 11 * side + 4;
      }
      var base = el("path", { d: d, "class": "gd-edge", "marker-end": "url(#gd" + idx + "-base)" }, gBase);
      var alt = el("path", { d: d, "class": "gd-alt", "marker-end": "url(#gd" + idx + "-alt)" }, gAlt);
      var hi = el("path", { d: d, "class": "gd-hi" }, gHi);
      var tl = el("text", { x: lx, y: ly, "text-anchor": "middle", "class": "gd-tag-label" }, gHi);
      edges[key(a, b)] = { alt: alt, hi: hi, base: base, tag: tl };
    });

    var nodes = {};
    var initial = cfg.initial || [], final = cfg.final || [];
    ids.forEach(function (id) {
      var p = cfg.nodes[id], g = el("g", { "class": "gd-node" }, gN), shape;
      if (BOX) shape = el("rect", { x: p[0] - BW, y: p[1] - BH, width: BW * 2, height: BH * 2, rx: 6 }, g);
      else shape = el("circle", { cx: p[0], cy: p[1], r: R }, g);
      if (initial.indexOf(id) >= 0) g.classList.add("gd-initial");
      if (final.indexOf(id) >= 0 && !BOX) el("circle", { cx: p[0], cy: p[1], r: R - 4, "class": "gd-ring" }, g);
      var tx = el("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle" }, g);
      tx.textContent = id;
      var pos = typeof cfg.labelPos === "object" ? (cfg.labelPos[id] || "below") : (cfg.labelPos || "below");
      var sh = BOX ? BH : R, sa = { "class": "gd-sub", "text-anchor": "middle", x: p[0], y: p[1] + sh + 13 };
      if (pos === "above") sa.y = p[1] - sh - 6;
      if (pos === "right") { sa.x = p[0] + R + 4; sa.y = p[1] + R + 2; sa["text-anchor"] = "start"; }
      if (pos === "left") { sa.x = p[0] - R - 4; sa.y = p[1] + R + 2; sa["text-anchor"] = "end"; }
      var sub = el("text", sa, g);
      g.sub = sub;
      nodes[id] = g;
    });

    var cap = document.createElement("div");
    cap.className = "gd-caption";
    cap.setAttribute("aria-live", "polite");
    fig.appendChild(cap);

    var bar = document.createElement("div");
    bar.className = "gd-controls";
    function button(label, title) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.title = title;
      bar.appendChild(b);
      return b;
    }
    var prev = button("◀ Prev", "Previous step");
    var count = document.createElement("span");
    count.className = "gd-count";
    bar.appendChild(count);
    var next = button("Next ▶", "Next step");
    var again = button("↺", "Start again");
    fig.appendChild(bar);

    var legend = [];
    if (!BOX && initial.length) legend.push("amber = initial node");
    if (!BOX && final.length) legend.push("double ring = final node");
    if (cfg.steps.some(function (s) { return s.alt; })) legend.push("dashed orange = path being toured");
    if (cfg.steps.some(function (s) { return s.tags; })) legend.push("T tree \u00B7 B back \u00B7 F forward \u00B7 C cross");
    if (legend.length) {
      var lg = document.createElement("div");
      lg.className = "gd-legend";
      lg.textContent = legend.join(" · ");
      fig.appendChild(lg);
    }

    var i = 0, timers = [];
    var arrow = "url(#gd" + idx + "-path)";
    // Draw an edge from its start to its end, after `delay` milliseconds.
    function draw(path, delay) {
      var len = path.getTotalLength();
      path.style.transition = "none";
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = reduce ? 0 : len;
      path.classList.add("on");
      if (reduce) { path.setAttribute("marker-end", arrow); return; }
      // Show the arrowhead only once the line has reached it.
      timers.push(setTimeout(function () { path.setAttribute("marker-end", arrow); }, delay + STEP_MS));
      path.getBoundingClientRect();
      path.style.transition = "stroke-dashoffset " + (STEP_MS / 1000) + "s ease " + (delay / 1000) + "s";
      path.style.strokeDashoffset = 0;
    }
    function render() {
      var st = cfg.steps[i];
      timers.forEach(clearTimeout);
      timers = [];
      Object.keys(edges).forEach(function (k) {
        edges[k].hi.classList.remove("on");
        edges[k].hi.removeAttribute("marker-end");
        edges[k].alt.classList.remove("on");
        edges[k].base.setAttribute("class", "gd-edge");
        edges[k].tag.textContent = "";
      });
      var labels = st.labels || cfg.labels || {};
      ids.forEach(function (id) { nodes[id].sub.textContent = labels[id] || ""; });
      (st.tags || []).forEach(function (t) {
        var x = edges[key(t[0], t[1])];
        if (!x) return;
        x.base.setAttribute("class", "gd-edge gd-tag gd-" + t[2]);
        x.tag.textContent = { tree: "T", back: "B", forward: "F", cross: "C" }[t[2]] || "";
        x.tag.setAttribute("class", "gd-tag-label gd-" + t[2]);
      });
      ids.forEach(function (id) {
        nodes[id].classList.remove("gd-mark", "gd-cur", "gd-on");
        nodes[id].style.transitionDelay = "0s";
      });

      pathEdges(st.alt).forEach(function (e) {
        var x = edges[key(e[0], e[1])];
        if (x) x.alt.classList.add("on");
      });
      (st.mark || []).forEach(function (id) { if (nodes[id]) nodes[id].classList.add("gd-mark"); });
      (st.on || []).forEach(function (id) { if (nodes[id]) nodes[id].classList.add("gd-on"); });

      var seq = (st.edges || []).concat(pathEdges(st.path)), seen = {}, n = 0;
      if (st.path && st.path.length) {
        nodes[st.path[0]].classList.add("gd-on");
      }
      seq.forEach(function (e) {
        var k = key(e[0], e[1]), x = edges[k];
        if (!x) { console.warn("graph-demo: no edge " + k); return; }
        if (!seen[k]) { draw(x.hi, n * STEP_MS); seen[k] = true; }
        var tgt = nodes[e[1]];
        tgt.style.transitionDelay = (STEP_MS ? (n + 1) * STEP_MS / 1000 : 0) + "s";
        tgt.classList.add("gd-on");
        n++;
      });
      if (st.cur && nodes[st.cur]) nodes[st.cur].classList.add("gd-cur");

      cap.innerHTML = st.text || "";
      count.textContent = (i + 1) + " / " + cfg.steps.length;
      prev.disabled = i === 0;
      next.disabled = i === cfg.steps.length - 1;
    }
    prev.onclick = function () { if (i > 0) { i--; render(); } };
    next.onclick = function () { if (i < cfg.steps.length - 1) { i++; render(); } };
    again.onclick = function () { i = 0; render(); };

    script.parentNode.insertBefore(fig, script);
    render();
  }

  function init() {
    var all = document.querySelectorAll('script.graph-demo[type="application/json"]');
    for (var i = 0; i < all.length; i++) build(all[i], i);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
