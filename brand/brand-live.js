/* BRAND HOME: the live background of the Examples in use card (2026-12-20, "tech-ify it even more", then "have the background not have to use figma motion. use the web
   tools available so we get a high quality background"). The dots are drawn on the graphics card at the screen's own resolution, so they stay sharp at any size; slow light
   moves through them like a pressure map. No pulses or lines ("that pulse is way too much").
   The slides are still the Figma film , cut out: brand/examples-slides.mp4 holds the picture in its top half and its
   transparency in its bottom half, and both are put together here. Without WebGL the card shows the picture of the slides on plain navy. Reduced motion: one still frame. */
(function () {
  "use strict";
  var STEP = 10;   // px between dots; "make the beads very small"
  // where the slides sit, in the film's own units: wide cards line up with the right side, phones with the middle
  var WIDE = { w: 2640, h: 720, x: 1448, y: 0 }, PHONE = { w: 1812, h: 1232, x: 416, y: 156 }, CUT = { w: 1480 / 1.5, h: 720 };

  var DOT_V = [
    "attribute vec2 a; uniform vec2 size; uniform mediump float dpr; uniform float t, low; varying float v, pt, calm;",
    "vec3 p3(vec3 x){ return mod(((x*34.)+1.)*x, 289.); }",
    "float noise(vec2 p){",   // simplex noise, 2D
    "  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);",
    "  vec2 i = floor(p + dot(p, C.yy)), x0 = p - i + dot(i, C.xx), i1 = x0.x > x0.y ? vec2(1., 0.) : vec2(0., 1.);",
    "  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);",
    "  vec3 q = p3(p3(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));",
    "  vec3 k = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.); k = k*k; k = k*k;",
    "  vec3 x = 2.*fract(q*C.www) - 1., h = abs(x) - .5, o = floor(x + .5), a0 = x - o;",
    "  k *= 1.79284291400159 - .85373472095314*(a0*a0 + h*h);",
    "  vec3 g; g.x = a0.x*x0.x + h.x*x0.y; g.yz = a0.yz*x12.xz + h.yz*x12.yw; return 130.*dot(k, g); }",
    "void main(){",
    "  vec2 p = a/420.;",
    "  vec2 q = p + .35*vec2(noise(p*.9 + vec2(0., t*.035)), noise(p*.9 + vec2(7.3, -t*.03)));",   // bend the field, so the light folds instead of sliding
    "  float n = noise(q*vec2(.75, 1.25) + vec2(-t*.05, t*.018));",
    "  float band = pow(1. - min(abs(n)*1.15, 1.), 2.2);",           // a soft line of light where the field crosses zero
    "  float swell = smoothstep(-.2, 1., noise(q*.55 + vec2(t*.03, 3.1)));",
    "  v = clamp(band*(.5 + .6*swell) + .14*swell, 0., 1.);",
    "  calm = 1. - low*smoothstep(.6, .78, a.y/size.y); v *= calm;",      // phones: calm under the caption
    "  pt = 4.*dpr; gl_PointSize = pt;",
    "  gl_Position = vec4(a.x/size.x*2. - 1., 1. - a.y/size.y*2., 0., 1.); }"].join("\n");
  var DOT_F = [
    "precision mediump float; uniform mediump float dpr; varying float v, pt, calm;",
    "void main(){",
    "  vec2 d = (gl_PointCoord - .5)*pt;",
    "  float r = mix(.55, .85, v)*dpr, c = clamp(r - length(d) + .5, 0., 1.);",   // lit dots are a touch bigger
    "  vec3 dim = vec3(.23, .3, .42), blue = vec3(.18, .45, .93), pale = vec3(.78, .87, 1.);",
    "  vec3 col = mix(mix(dim, blue, smoothstep(.05, .5, v)), pale, smoothstep(.6, 1., v));",
    "  float o = c*mix(.8, 1., v)*mix(.25, 1., calm); gl_FragColor = vec4(col*o, o); }"].join("\n");
  var CUT_V = "attribute vec2 a; uniform vec4 box; varying vec2 uv; void main(){ uv = a; vec2 p = box.xy + a*box.zw; gl_Position = vec4(p.x*2. - 1., 1. - p.y*2., 0., 1.); }";
  var CUT_F = "precision mediump float; uniform sampler2D film; varying vec2 uv; void main(){ float y = clamp(uv.y, .001, .999)*.5; vec3 c = texture2D(film, vec2(uv.x, y)).rgb; float o = smoothstep(.03, .97, texture2D(film, vec2(uv.x, y + .5)).r); gl_FragColor = vec4(min(c*1.03, vec3(o)), o); }";   // 1.03 brings the film's blue back to Best Blue

  function program(gl, v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var at = {}; ["size", "dpr", "t", "low", "box", "film"].forEach(function (u) { at[u] = gl.getUniformLocation(p, u); });
    return { p: p, at: at };
  }

  /* canvas: in the card, with the picture of the slides above it. still = draw once, no film */
  window.BrandLive = function (canvas, src, phone, still) {
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return;
    var dots, cut; try { dots = program(gl, DOT_V, DOT_F); cut = program(gl, CUT_V, CUT_F); } catch (e) { console.warn("Examples background:", e.message); return; }
    var grid = gl.createBuffer(), quad = gl.createBuffer(), tex = gl.createTexture(), n = 0, W = 0, H = 0, dpr = 1, raf = 0, on = false, dead = false, t = 40, last = 0, fresh = false, ready = false, seen = -1, video = null, box = null;
    var photo = canvas.parentNode.querySelector(".brand-art__slides");
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(0);

    function fit() {
      var w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, 3); if (!w || !h || (w === W && h === H && d === dpr)) return;
      W = w; H = h; dpr = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      var a = [], snap = function (v) { return (Math.round(v * d) + .5) / d; }, cols = Math.ceil(w / STEP) + 1, rows = Math.ceil(h / STEP) + 1, x0 = (w - (cols - 1) * STEP) / 2, y0 = (h - (rows - 1) * STEP) / 2;   // each dot on a whole screen pixel
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) a.push(snap(x0 + i * STEP), snap(y0 + j * STEP));
      n = a.length / 2; gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
      var f = phone ? PHONE : WIDE, s = h / f.h, left = phone ? w / 2 - f.w * s / 2 : w - f.w * s;
      box = [(left + f.x * s) / w, f.y * s / h, CUT.w * s / w, CUT.h * s / h];
      draw();
    }
    function draw() {
      if (dead || !n) return;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(dots.p); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(dots.at.size, W, H); gl.uniform1f(dots.at.dpr, dpr); gl.uniform1f(dots.at.t, t); gl.uniform1f(dots.at.low, phone ? 1 : 0); gl.drawArrays(gl.POINTS, 0, n);
      if (video && video.readyState > 1 && (fresh || (!video.requestVideoFrameCallback && video.currentTime !== seen))) {
        fresh = false; seen = video.currentTime; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        if (!ready) { ready = true; if (photo) photo.style.visibility = "hidden"; }
      }
      if (ready) { gl.useProgram(cut.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform4f(cut.at.box, box[0], box[1], box[2], box[3]); gl.uniform1i(cut.at.film, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    }
    function frame(now) {
      raf = 0; if (!canvas.isConnected) { end(true); return; } if (!on || dead) return;
      t += Math.min((now - last) / 1000, .1); last = now; draw(); raf = requestAnimationFrame(frame);
    }
    function run(yes) {
      on = yes && !dead; if (!on) { if (video) video.pause(); return; }
      last = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
      var p = video.play(); if (p && p.catch) p.catch(function () {});
    }
    function end(free) {   // the card left the page, or the graphics card let go: back to the picture
      if (dead) return; dead = true; on = false; if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
      if (photo) photo.style.visibility = ""; if (free) { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } else canvas.style.visibility = "hidden";
    }
    canvas.addEventListener("webglcontextlost", function () { end(false); });
    if (!still) {
      video = document.createElement("video"); video.muted = true; video.loop = true; video.playsInline = true; video.preload = "auto"; video.crossOrigin = "anonymous"; video.src = src;   // the film comes from the scripts' host: without this the graphics card may not read it
      if (video.requestVideoFrameCallback) { var tick = function () { fresh = true; if (!dead) video.requestVideoFrameCallback(tick); }; video.requestVideoFrameCallback(tick); }
    }
    fit(); if ("ResizeObserver" in window) new ResizeObserver(function () { if (!dead) fit(); }).observe(canvas); else window.addEventListener("resize", fit);
    if (still) return;
    new IntersectionObserver(function (es) { if (!canvas.isConnected) { end(true); return; } run(es[es.length - 1].isIntersecting); }, { threshold: .15 }).observe(canvas);
  };
})();
