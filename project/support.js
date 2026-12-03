/*
 * Standalone runtime for Claude Design .dc.html artboards, so the prototype
 * can be opened from GitHub Pages (or any static host) outside the canvas.
 *
 * Supports what these artboards use: {{holes}}, <sc-if>, <sc-for>, <dc-import>,
 * <helmet>, on* event attributes, and `class Component extends DCLogic`
 * with props / state / setState / componentDidMount / componentWillUnmount.
 * Images hosted on the canvas (/_blob/<id>) are mapped to ../assets/.
 */
(function () {
  'use strict';

  var ASSET_BASE = '../assets/';
  var ASSETS = {
    '6da7ba0f731b8105e760abe2ec07bafe': 'starbucks-frappe.jpg',
    '009597054e5ab0d90b1aa9f750c5bac8': 'kfc-chicken.jpg',
    '2af67b351f1293509854fd8420defe4d': 'hungryhub-logo.jpg',
    '0ac19b44b43f50e61086988a2e826683': 'pizza.jpg',
    '28277a3ba8ffba9413c9e35521b1d548': 'ais-5g.jpg',
    'b5894c5de83d263c0b4ec4fab41f8708': 'airpods-max.jpg',
    '85c3c3c181c2ea54ce78614627f79c62': 'major-logo.jpg',
    '2a33d7a44f5806c00744ea51efdee690': 'sf-logo.jpg',
    '4dcf888501727879c9e7a034c6f68e1f': 'ais-avatar.png',
    'fa01bc51353aaaa2ecc6a1c4fd2576b1': 'myais-icon.png',
    'f7c8ce9400f3191c5a97cfbac6509381': 'placeholder-white.svg',
    '5fc04a2b9b3535974c936348b722dc9a': 'serenade-logo.png'
  };

  // Phone-friendly head: real device width, edge-to-edge, and "Add to Home Screen" runs full screen.
  document.write(
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">' +
    '<meta name="apple-mobile-web-app-capable" content="yes">' +
    '<meta name="mobile-web-app-capable" content="yes">' +
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">' +
    '<meta name="theme-color" content="#FCFCFC">' +
    '<link rel="manifest" href="../manifest.webmanifest">' +
    '<link rel="apple-touch-icon" href="../assets/icon-192.png">'
  );

  // Stop the HTML parser here: the rest of this file arrives as raw text,
  // so the template is never rendered (or its {{holes}} fetched) as live HTML.
  document.write('<plaintext id="__dc_src" style="display:none">');

  // ---------------------------------------------------------------- helpers
  function mapAsset(v) {
    if (typeof v !== 'string') return v;
    var m = v.match(/^\/_blob\/([0-9a-f]{32})/);
    return m && ASSETS[m[1]] ? ASSET_BASE + ASSETS[m[1]] : v;
  }

  function between(text, open, close) {
    var i = text.indexOf(open);
    if (i < 0) return null;
    var j = text.indexOf(close, i + open.length);
    return j < 0 ? null : text.slice(i + open.length, j);
  }

  function parseDef(text) {
    var xdc = between(text, '<x-dc>', '</x-dc>');
    var scriptOpen = text.search(/<script[^>]*type="text\/x-dc"[^>]*>/);
    var code = '';
    if (scriptOpen >= 0) {
      var start = text.indexOf('>', scriptOpen) + 1;
      code = text.slice(start, text.indexOf('</script>', start));
    }
    var tpl = document.createElement('template');
    tpl.innerHTML = xdc || '';
    var Cls = new Function('DCLogic', code + '\n;return typeof Component !== "undefined" ? Component : DCLogic;')(DCLogic);
    return { tpl: tpl, Cls: Cls };
  }

  function DCLogic() { this.props = {}; this.state = null; }
  DCLogic.prototype.renderVals = function () { return {}; };
  DCLogic.prototype.setState = function () {};
  DCLogic.prototype.forceUpdate = function () {};

  // ------------------------------------------------------------- templating
  var HOLE_G = /\{\{\s*([^}]*?)\s*\}\}/g;
  var HOLE_ONE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;
  var HAS_HOLE = /\{\{/;

  function lookup(path, scopes) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.');
    var val, found = false;
    for (var i = scopes.length - 1; i >= 0; i--) {
      var sc = scopes[i];
      if (sc != null && parts[0] in Object(sc)) { val = sc[parts[0]]; found = true; break; }
    }
    if (!found) return undefined;
    for (var k = 1; k < parts.length; k++) {
      if (val == null) return undefined;
      val = val[parts[k]];
    }
    return val;
  }

  function interp(str, scopes) {
    return str.replace(HOLE_G, function (_, p) {
      var v = lookup(p, scopes);
      return v == null ? '' : String(v);
    });
  }

  function attrVal(str, scopes) {
    var m = str.match(HOLE_ONE);
    if (m) return lookup(m[1], scopes);
    return HAS_HOLE.test(str) ? interp(str, scopes) : str;
  }

  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  // Build a light virtual tree from the template for the current values.
  function build(nodes, scopes, out) {
    out = out || [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.nodeType === 3) {
        out.push({ text: HAS_HOLE.test(n.nodeValue) ? interp(n.nodeValue, scopes) : n.nodeValue });
      } else if (n.nodeType === 1) {
        var tag = n.localName;
        if (tag === 'helmet') continue;
        if (tag === 'sc-if') {
          if (attrVal(n.getAttribute('value') || '', scopes)) build(n.childNodes, scopes, out);
          continue;
        }
        if (tag === 'sc-for') {
          var list = attrVal(n.getAttribute('list') || '', scopes) || [];
          var as = n.getAttribute('as') || 'item';
          for (var j = 0; j < list.length; j++) {
            var sc = { $index: j };
            sc[as] = list[j];
            build(n.childNodes, scopes.concat([sc]), out);
          }
          continue;
        }
        if (tag === 'dc-import') {
          var props = {};
          for (var a = 0; a < n.attributes.length; a++) {
            var at = n.attributes[a];
            if (at.name === 'name' || at.name.indexOf('hint-') === 0) continue;
            props[camel(at.name)] = attrVal(at.value, scopes);
          }
          out.push({ comp: n.getAttribute('name'), props: props });
          continue;
        }
        var attrs = {}, events = {};
        for (var b = 0; b < n.attributes.length; b++) {
          var att = n.attributes[b];
          var v = attrVal(att.value, scopes);
          if (att.name.slice(0, 2) === 'on') { events[att.name.slice(2)] = v; continue; }
          if (att.name === 'src') v = mapAsset(v);
          attrs[att.name] = v;
        }
        out.push({ tag: tag, ns: n.namespaceURI, attrs: attrs, events: events, children: build(n.childNodes, scopes) });
      }
    }
    return out;
  }

  // ------------------------------------------------------------- reconcile
  function setAttrs(el, attrs) {
    var name;
    for (name in attrs) {
      var v = attrs[name];
      if (v === false || v == null) { if (el.hasAttribute(name)) el.removeAttribute(name); continue; }
      var s = v === true ? '' : String(v);
      if (el.getAttribute(name) !== s) el.setAttribute(name, s);
    }
    for (var i = el.attributes.length - 1; i >= 0; i--) {
      name = el.attributes[i].name;
      if (!(name in attrs)) el.removeAttribute(name);
    }
  }

  function setEvents(el, events) {
    el.__dcH = events;
    el.__dcOn = el.__dcOn || {};
    for (var type in events) {
      if (!el.__dcOn[type]) {
        el.__dcOn[type] = true;
        el.addEventListener(type, (function (t) {
          return function (e) { var f = el.__dcH && el.__dcH[t]; if (typeof f === 'function') f(e); };
        })(type));
      }
    }
  }

  function create(v) {
    if (v.text != null) return document.createTextNode(v.text);
    if (v.comp) {
      var host = document.createElement('dc-c');
      host.style.display = 'contents';
      mountInstance(host, DEFS[v.comp], v.props);
      return host;
    }
    var el = v.ns && v.ns !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(v.ns, v.tag)
      : document.createElement(v.tag);
    setAttrs(el, v.attrs);
    setEvents(el, v.events);
    reconcile(el, v.children);
    return el;
  }

  function same(d, v) {
    if (v.text != null) return d.nodeType === 3;
    if (v.comp) return d.nodeType === 1 && d.__dcInst && d.__dcInst.def === DEFS[v.comp];
    return d.nodeType === 1 && !d.__dcInst && d.localName === v.tag && (d.namespaceURI || '') === (v.ns || d.namespaceURI);
  }

  function update(d, v) {
    if (v.text != null) { if (d.nodeValue !== v.text) d.nodeValue = v.text; return; }
    if (v.comp) { d.__dcInst.dc.props = v.props; renderInstance(d.__dcInst); return; }
    setAttrs(d, v.attrs);
    setEvents(d, v.events);
    reconcile(d, v.children);
  }

  function unmountTree(node) {
    if (node.nodeType !== 1) return;
    if (node.__dcInst && node.__dcInst.dc.componentWillUnmount) {
      try { node.__dcInst.dc.componentWillUnmount(); } catch (e) { console.error(e); }
    }
    for (var i = 0; i < node.childNodes.length; i++) unmountTree(node.childNodes[i]);
  }

  function reconcile(parent, vlist) {
    var i;
    for (i = 0; i < vlist.length; i++) {
      var d = parent.childNodes[i], v = vlist[i];
      if (!d) parent.appendChild(create(v));
      else if (same(d, v)) update(d, v);
      else { unmountTree(d); parent.replaceChild(create(v), d); }
    }
    while (parent.childNodes.length > vlist.length) {
      var last = parent.lastChild;
      unmountTree(last);
      parent.removeChild(last);
    }
  }

  // ------------------------------------------------------------- instances
  var DEFS = {};
  var HELMETS = [];

  function injectHelmet(def) {
    if (HELMETS.indexOf(def) >= 0) return;
    HELMETS.push(def);
    var helmet = def.tpl.content.querySelector('helmet');
    if (!helmet) return;
    Array.prototype.forEach.call(helmet.children, function (c) {
      document.head.appendChild(document.importNode(c, true));
    });
  }

  function mountInstance(host, def, props) {
    injectHelmet(def);
    var dc = new def.Cls();
    dc.props = props || {};
    dc.state = dc.state || null;
    var inst = { def: def, dc: dc, host: host, queued: false };
    dc.setState = function (patch) {
      var prev = dc.state || {};
      var next = typeof patch === 'function' ? patch(prev, dc.props) : patch;
      dc.state = Object.assign({}, prev, next || {});
      schedule(inst);
    };
    dc.forceUpdate = function () { schedule(inst); };
    host.__dcInst = inst;
    renderInstance(inst);
    if (dc.componentDidMount) setTimeout(function () { try { dc.componentDidMount(); } catch (e) { console.error(e); } }, 0);
    return inst;
  }

  function schedule(inst) {
    if (inst.queued) return;
    inst.queued = true;
    Promise.resolve().then(function () { inst.queued = false; renderInstance(inst); });
  }

  function renderInstance(inst) {
    var vals;
    try { vals = inst.dc.renderVals() || {}; } catch (e) { console.error(e); return; }
    reconcile(inst.host, build(inst.def.tpl.content.childNodes, [vals]));
  }

  function collectImports(def, names) {
    Array.prototype.forEach.call(def.tpl.content.querySelectorAll('dc-import'), function (n) {
      var nm = n.getAttribute('name');
      if (nm && names.indexOf(nm) < 0) names.push(nm);
    });
    return names;
  }

  function loadImports(def) {
    var names = collectImports(def, []).filter(function (n) { return !DEFS[n]; });
    return Promise.all(names.map(function (nm) {
      return fetch(nm + '.dc.html').then(function (r) { return r.text(); }).then(function (text) {
        DEFS[nm] = parseDef(text);
        return loadImports(DEFS[nm]);
      });
    }));
  }

  // ------------------------------------------------------------- page frame
  // Desktop: the phone sits centred and scaled to fit the window (no page scroll).
  // Phone (or narrow window): the screen fills the whole viewport, full screen.
  function frame() {
    var embedded = window.self !== window.top;
    var css = document.createElement('style');
    css.textContent = embedded
      ? 'html,body{margin:0;background:transparent}#dc-stage{width:402px;height:874px}#dc-frame{width:402px;height:874px}'
      : 'html,body{margin:0;height:100%;overflow:hidden;background:#E9ECEF;overscroll-behavior:none}' +
        '#dc-stage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}' +
        '#dc-frame{position:relative;width:402px;height:874px;flex:none;border-radius:56px;overflow:hidden;background:#FCFCFC;' +
        'box-shadow:0 30px 60px -20px rgba(0,0,0,.35),0 0 0 10px #1C1D20}' +
        // let the 402x874 artboard roots stretch to the frame height
        '#dc-frame div[style*="height: 874px"]{height:100% !important}' +
        'html.dc-phone,html.dc-phone body{background:#FCFCFC}' +
        'html.dc-phone #dc-stage{align-items:flex-start;justify-content:flex-start}' +
        'html.dc-phone #dc-frame{border-radius:0;box-shadow:none}';
    document.head.appendChild(css);
    var stage = document.createElement('div');
    stage.id = 'dc-stage';
    var fr = document.createElement('div');
    fr.id = 'dc-frame';
    stage.appendChild(fr);
    document.body.appendChild(stage);
    var TOP_GAP = 44;
    var probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top)';
    document.body.appendChild(probe);
    function fit() {
      if (embedded) return;
      var vv = window.visualViewport;
      var vw = vv ? vv.width : window.innerWidth;
      var vh = vv ? vv.height : window.innerHeight;
      var phone = vw <= 540 || (vw < vh && Math.min(vw, vh) <= 820 && ('ontouchstart' in window));
      document.documentElement.classList.toggle('dc-phone', phone);
      var z;
      if (phone) {
        z = vw / 402;
        // Artboards keep ~54px at the top for a drawn status bar. On a real phone the
        // browser (or the system) already shows one, so pull that space off the top,
        // less whatever the safe area already covers (full-screen web app).
        var inset = probe.getBoundingClientRect().height / z;
        var pull = Math.max(0, TOP_GAP - inset);
        fr.style.zoom = String(z);
        fr.style.marginTop = (-pull) + 'px';
        fr.style.height = (vh / z + pull) + 'px';
      } else {
        z = Math.min(1, (vh - 48) / 874, (vw - 48) / 402);
        fr.style.zoom = String(Math.max(0.35, z));
        fr.style.marginTop = '0px';
        fr.style.height = '874px';
      }
    }
    fit();
    window.addEventListener('resize', fit);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 250); });
    return fr;
  }

  // ------------------------------------------------------------- boot
  document.addEventListener('DOMContentLoaded', function () {
    var srcEl = document.getElementById('__dc_src');
    var text = srcEl ? srcEl.textContent : '';
    if (srcEl) srcEl.parentNode.removeChild(srcEl);
    var def;
    try { def = parseDef(text); } catch (e) { console.error(e); return; }
    loadImports(def).then(function () {
      var root = frame();
      var host = document.createElement('dc-c');
      host.style.display = 'contents';
      root.appendChild(host);
      var params = {};
      new URLSearchParams(location.search).forEach(function (v, k) { params[camel(k)] = v; });
      mountInstance(host, def, params);
    }).catch(function (e) { console.error(e); });
  });
})();
