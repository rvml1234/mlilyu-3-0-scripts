/* Sale card background (2026-12-04, Ramir: "use this for the card backgrounds", with ~/Downloads/lin-1-gradient-background.html).
   "Background by Pryzm — https://pryzm.design": the look (PAYLOAD) and Pryzm's embed runtime, copied unchanged from that file except the last call, which
   now exposes window.MLILY_SALE_BG(el). Pryzm's terms (in the header below) allow use on your own sites. Static (anim.playing false): one WebGL render per
   card, redrawn on resize; without WebGL the card keeps the CSS gradient the runtime sets as its fallback. */
/*
 * Background by Pryzm — https://pryzm.design
 *
 * Yours to use on your own and your clients' sites, and in templates or products
 * you sell. Don't sell this file on its own as a product, or use it to build a
 * competing background generator. Full terms: https://pryzm.design/terms
 */
(function () {
  var PAYLOAD = {"v":1,"frag":"#version 300 es\nprecision highp float;\nout vec4 fragColor;\nuniform vec2  u_res;\nuniform float u_time;\nuniform float u_warp;\nuniform float u_flow;\nuniform float u_scale;\nuniform int   u_octaves;\nuniform float u_contrast;\nuniform float u_grain;\nuniform float u_grainsize;\nuniform int   u_grainBlendMode;\nuniform float u_seed;\nuniform int   u_shape;\nuniform float u_angle;\nuniform vec2  u_center;\nuniform float u_softness;\nuniform float u_blur;\nuniform float u_aberration;\nuniform int   u_distortion;\nuniform float u_distAmount;\nuniform float u_distCount;\nuniform float u_distShadows;\nuniform float u_distHighlights;\nuniform float u_distBump;\nuniform float u_pixelate;\nuniform int   u_ditherMode;\nuniform int   u_ditherMatrix;\nuniform float u_ditherPattern;\nuniform float u_ditherLevels;\nuniform float u_ditherStrength;\nuniform int   u_ditherColor;\nuniform float u_asciiSize;\nuniform float u_asciiCellRatio;\nuniform int   u_asciiStyle;\nuniform int   u_asciiColor;\nuniform float u_asciiBackground;\nuniform float u_asciiExposure;\nuniform float u_asciiFill;\nuniform float u_asciiDensity;\nuniform float u_asciiScatter;\nuniform float u_asciiOpacity;\nuniform int   u_asciiBlend;\nuniform float u_asciiCharCount;\nuniform float u_halftoneSize;\nuniform int   u_halftoneStyle;\nuniform int   u_halftoneStagger;\nuniform float u_halftoneDotScale;\nuniform int   u_halftoneColor;\nuniform float u_halftoneBackground;\nuniform vec3  u_halftonePaperColor;\nuniform float u_halftoneEmboss;\nuniform float u_plaidColumnSize;\nuniform float u_plaidRowSize;\nuniform float u_plaidColumnStrength;\nuniform float u_plaidRowStrength;\nuniform float u_plaidBandWidth;\nuniform float u_plaidBackground;\nuniform float u_plaidAngle;\nuniform int   u_plaidColorMode;\nuniform vec3  u_plaidInkColor;\nuniform int   u_plaidBlendMode;\nuniform int   u_light;\nuniform float u_lightAmount;\nuniform float u_lightSize;\nuniform vec2  u_lightCenter;\nuniform int   u_waves;\nuniform float u_wavesFrequency;\nuniform float u_wavesAmplitude;\nuniform float u_wavesPhase;\nuniform float u_wavesFalloff;\nuniform float u_wavesDisplace;\nuniform vec2  u_wavesCenter;\nuniform float u_gradientOverlay;\nuniform int   u_blendMode;\nuniform float u_grainSeed;\nuniform vec2  u_imageRes;\nuniform float u_imageScale;\nuniform vec2  u_imageOffset;\nuniform float u_imgBrightness;\nuniform float u_imgContrast;\nuniform float u_imgSaturation;\nuniform float u_imgExposure;\nuniform int   u_imgFilter;\nuniform int   u_blobCount;\nuniform float u_blobSize;\nuniform float u_blobSpread;\nuniform float u_blobSoftness;\nuniform float u_blobMerge;\nuniform float u_blobSeed;\nuniform float u_blobDrift;\nuniform float u_blobAmount;\nuniform int   u_blobLayout;\nuniform float u_blobDensity;\nuniform int   u_blobShape;\nuniform float u_blobShapeAmount;\nuniform int   u_stopCount;\nuniform float u_stopPos[8];\nuniform vec3  u_stopCol[8];\n\nfloat refPxScale(){\n  return max(min(u_res.x, u_res.y) / 1080.0, 0.05);\n}\n\nvec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }\nvec2 mod289(vec2 x){ return x - floor(x * (1.0/289.0)) * 289.0; }\nvec3 permute(vec3 x){ return mod289(((x*34.0)+1.0)*x); }\nfloat snoise(vec2 v){\n  const vec4 C = vec4(0.211324865405187, 0.366025403784439,\n                     -0.577350269189626, 0.024390243902439);\n  vec2 i  = floor(v + dot(v, C.yy));\n  vec2 x0 = v - i + dot(i, C.xx);\n  vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);\n  vec4 x12 = x0.xyxy + C.xxzz;\n  x12.xy -= i1;\n  i = mod289(i);\n  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))\n         + i.x + vec3(0.0, i1.x, 1.0));\n  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);\n  m = m*m; m = m*m;\n  vec3 x  = 2.0 * fract(p * C.www) - 1.0;\n  vec3 h  = abs(x) - 0.5;\n  vec3 ox = floor(x + 0.5);\n  vec3 a0 = x - ox;\n  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);\n  vec3 g;\n  g.x  = a0.x  * x0.x  + h.x  * x0.y;\n  g.yz = a0.yz * x12.xz + h.yz * x12.yw;\n  return 130.0 * dot(m, g);\n}\nfloat noise(vec2 p){ return snoise(p) * 0.5 + 0.5; }\n\nfloat fbm(vec2 p){\n  float v = 0.0, amp = 0.5;\n  for(int i=0;i\u003c6;i++){\n    if(i >= u_octaves) break;\n    v += amp * noise(p);\n    p *= 2.0; amp *= 0.5;\n  }\n  return v;\n}\nfloat hash12(vec2 p){\n  vec3 p3 = fract(vec3(p.xyx) * 0.1031);\n  p3 += dot(p3, p3.yzx + 33.33);\n  return fract((p3.x + p3.y) * p3.z);\n}\n\nconst float PI = 3.14159265359;\nconst float TWO_PI = 6.28318530718;\n\nvec2 loopOffset(float amp){\n  return amp * vec2(sin(u_time), 1.0 - cos(u_time));\n}\nfloat loopPhaseAdd(float rate){\n  return u_time * max(1.0, floor(rate + 0.5));\n}\n\nvec3 sampleGradientStops(float t){\n  t = clamp(t, 0.0, 1.0);\n  if(u_stopCount \u003c= 0) return vec3(0.0);\n  if(u_stopCount == 1) return u_stopCol[0];\n\n  float soften = u_softness * 0.25;\n\n  if(u_stopCount >= 2){\n    float p0 = u_stopPos[0];\n    float p1 = u_stopPos[1];\n    if(t \u003c= p1 || u_stopCount == 2){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[0], u_stopCol[1], u);\n    }\n  }\n  if(u_stopCount >= 3){\n    float p0 = u_stopPos[1];\n    float p1 = u_stopPos[2];\n    if(t \u003c= p1 || u_stopCount == 3){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[1], u_stopCol[2], u);\n    }\n  }\n  if(u_stopCount >= 4){\n    float p0 = u_stopPos[2];\n    float p1 = u_stopPos[3];\n    if(t \u003c= p1 || u_stopCount == 4){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[2], u_stopCol[3], u);\n    }\n  }\n  if(u_stopCount >= 5){\n    float p0 = u_stopPos[3];\n    float p1 = u_stopPos[4];\n    if(t \u003c= p1 || u_stopCount == 5){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[3], u_stopCol[4], u);\n    }\n  }\n  if(u_stopCount >= 6){\n    float p0 = u_stopPos[4];\n    float p1 = u_stopPos[5];\n    if(t \u003c= p1 || u_stopCount == 6){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[4], u_stopCol[5], u);\n    }\n  }\n  if(u_stopCount >= 7){\n    float p0 = u_stopPos[5];\n    float p1 = u_stopPos[6];\n    if(t \u003c= p1 || u_stopCount == 7){\n      float denom = max(p1 - p0, 0.0001);\n      float u = clamp((t - p0) / denom, 0.0, 1.0);\n      u = smoothstep(0.0 - soften, 1.0 + soften, u);\n      return mix(u_stopCol[5], u_stopCol[6], u);\n    }\n  }\n  {\n    float p0 = u_stopPos[6];\n    float p1 = u_stopPos[7];\n    float denom = max(p1 - p0, 0.0001);\n    float u = clamp((t - p0) / denom, 0.0, 1.0);\n    u = smoothstep(0.0 - soften, 1.0 + soften, u);\n    return mix(u_stopCol[6], u_stopCol[7], u);\n  }\n}\n\nfloat blobField(vec2 p, float aspect){ return 0.0; }\n\nvec3 fieldColorGenerate(vec2 uv){\n  float aspect = u_res.x / u_res.y;\n  float freqScale = mix(1.0, 0.45, u_softness);\n  float effectiveContrast = mix(u_contrast, 1.0, u_softness);\n\n  vec2 p = uv;\n  p.x *= aspect;\n  vec2 c = u_center;\n  c.x *= aspect;\n\n  vec2 nst = uv;\n  nst.x *= aspect;\n  nst *= u_scale;\n  nst += u_seed;\n  vec2 nstF = nst * freqScale;\n\n  nstF += loopOffset(u_flow * 0.55);\n  vec2 flowOff = loopOffset(u_flow * 0.18);\n\n  vec2 q = vec2(fbm(nstF + vec2(0.0,0.0) + loopOffset(0.1)),\n                fbm(nstF + vec2(5.2,1.3) - loopOffset(0.1)));\n\n  float fbmMean = 0.5 * (1.0 - pow(0.5, float(u_octaves)));\n  vec2 warpOff = (q - fbmMean) * u_warp;\n\n  float f;\n  float g;\n  bool meshMode = false;\n  vec3 meshCol;\n\n  if(u_waves == 1){\n    vec2 wc = u_wavesCenter;\n    wc.x *= aspect;\n    vec2 pp = p + warpOff;\n    float dist = length(pp - wc);\n    float freq = mix(12.0, 88.0, u_wavesFrequency);\n    float falloffK = mix(0.0, 5.0, u_wavesFalloff);\n    float phase = dist * freq / (1.0 + falloffK * dist) + u_wavesPhase * 6.28318 + loopPhaseAdd(1.5);\n    float wave01 = sin(phase) * 0.5 + 0.5;\n    float sharpness = mix(1.0, 6.0, u_wavesAmplitude);\n    f = pow(wave01, sharpness);\n    g = clamp(dist * mix(0.65, 1.8, u_wavesFalloff * 0.5 + u_wavesFrequency * 0.5), 0.0, 1.0);\n  } else if(u_shape == 0){\n    vec2 dir = vec2(cos(u_angle), sin(u_angle));\n    vec2 pp = p + warpOff + flowOff;\n    f = dot(pp - vec2(0.5*aspect, 0.5), dir) + 0.5;\n    g = clamp(f + (fbm(nstF*0.7) - 0.5)*0.3, 0.0, 1.0);\n  } else if(u_shape == 1){\n    vec2 pp = p + warpOff + flowOff;\n    f = length(pp - c) * 1.4;\n    g = clamp(f + (fbm(nstF*0.7) - 0.5)*0.3, 0.0, 1.0);\n  } else if(u_shape == 5){\n    vec2 pp = p + warpOff + flowOff;\n    vec2 c1 = vec2(u_center.x * aspect, u_center.y);\n    vec2 c2 = vec2((1.0 - u_center.x) * aspect, u_center.y);\n    f = min(length(pp - c1), length(pp - c2)) * 1.4;\n    g = clamp(f + (fbm(nstF*0.7) - 0.5)*0.3, 0.0, 1.0);\n  } else if(u_shape == 2){\n    vec2 pp = p + warpOff + flowOff - c;\n    f = (atan(pp.y, pp.x) + PI) / (2.0*PI);\n    g = clamp(fbm(nstF*0.7 + 3.0), 0.0, 1.0);\n  } else if(u_shape == 3){\n    vec2 m = clamp(uv + warpOff*0.5 + flowOff*0.5, 0.0, 1.0);\n    vec3 top = mix(u_stopCol[0], u_stopCol[1], m.x);\n    vec3 bot = mix(u_stopCol[2], u_stopCol[3], m.x);\n    meshCol = mix(top, bot, m.y);\n    float centerMix = 1.0 - length((m - 0.5) * 2.0);\n    meshCol = mix(meshCol, u_stopCol[4], smoothstep(0.0, 1.0, centerMix) * 0.65);\n    meshMode = true;\n    f = 0.0; g = 0.0;\n  } else {\n    vec2 r = vec2(fbm(nstF + u_warp*q + vec2(1.7,9.2) + loopOffset(0.15)),\n                  fbm(nstF + u_warp*q + vec2(8.3,2.8) - loopOffset(0.12)));\n    f = fbm(nstF + u_warp*r);\n    g = clamp(fbm(nstF*0.7 + r*u_warp + 3.0), 0.0, 1.0);\n  }\n\n  if(u_blobAmount > 0.0){\n    float bf = clamp(blobField(p + warpOff + flowOff, aspect), 0.0, 1.0);\n\n    if(meshMode){\n      meshMode = false;\n      f = 1.0 - bf;\n      g = bf;\n    } else {\n      f = mix(f, 1.0 - bf, u_blobAmount);\n    }\n  }\n\n  if(meshMode){\n    return meshCol;\n  }\n\n  f = clamp((f - 0.5) * effectiveContrast + 0.5, 0.0, 1.0);\n  vec3 col = sampleGradientStops(f);\n  return col;\n}\n\nvec2 applyPixelate(vec2 uv){\n  if(u_pixelate \u003c 2.0) return uv;\n  float aspect = u_res.x / u_res.y;\n  vec2 cells = vec2(u_pixelate * aspect, u_pixelate);\n  return (floor(uv * cells) + 0.5) / cells;\n}\n\nvec3 fieldColorAt(vec2 uv){\n  uv = applyPixelate(uv);\n  return fieldColorGenerate(uv);\n}\n\nvec3 sceneWithAberration(vec2 uv){\n  return fieldColorAt(uv);\n}\n\nvec3 colorPipelineAt(vec2 uv){\n  vec3 col = sceneWithAberration(uv);\n  return col;\n}\n\nvoid main(){\n  vec2 uv = gl_FragCoord.xy / u_res;\n  vec3 col = colorPipelineAt(uv);\n  float gr = hash12(floor(gl_FragCoord.xy / max(u_grainsize, 0.5)) + u_grainSeed + mod(floor(u_time * 24.0), floor(TWO_PI * 24.0)) * 137.0) - 0.5;\n  col += gr * u_grain;\n\n  float dth = (hash12(gl_FragCoord.xy) + hash12(gl_FragCoord.xy + 41.7) - 1.0) / 255.0;\n  col += dth;\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}","uniforms":[["uniform1f","u_warp",0.35],["uniform1f","u_flow",0],["uniform1f","u_scale",1.4],["uniform1i","u_octaves",1],["uniform1f","u_contrast",1.1],["uniform1f","u_grain",0.1],["uniform1f","u_grainsize",1],["uniform1f","u_seed",55],["uniform1f","u_grainSeed",55],["uniform1i","u_shape",0],["uniform1f","u_angle",2.8797932657906435],["uniform2f","u_center",0.5,0.5],["uniform1f","u_softness",0],["uniform1f","u_pixelate",120],["uniform1i","u_waves",0],["uniform1f","u_wavesFrequency",0.5],["uniform1f","u_wavesAmplitude",0.5],["uniform1f","u_wavesPhase",0],["uniform1f","u_wavesFalloff",0.35],["uniform2f","u_wavesCenter",0.5,0.5],["uniform1f","u_blobAmount",0],["uniform1i","u_stopCount",5],["uniform1f","u_stopPos[0]",0],["uniform3f","u_stopCol[0]",0.08627450980392157,0.09019607843137255,0.09803921568627451],["uniform1f","u_stopPos[1]",0.30686936936936937],["uniform3f","u_stopCol[1]",0,0.23137254901960785,0.5843137254901961],["uniform1f","u_stopPos[2]",0.5231735641891891],["uniform3f","u_stopCol[2]",0.1843137254901961,0.38823529411764707,0.6470588235294118],["uniform1f","u_stopPos[3]",0.7217412725225225],["uniform3f","u_stopCol[3]",0.3686274509803922,0.5411764705882353,0.7058823529411765],["uniform1f","u_stopPos[4]",1],["uniform3f","u_stopCol[4]",0.6431372549019608,0.7843137254901961,0.8823529411764706],["uniform1f","u_stopPos[5]",1],["uniform3f","u_stopCol[5]",0.6431372549019608,0.7843137254901961,0.8823529411764706],["uniform1f","u_stopPos[6]",1],["uniform3f","u_stopCol[6]",0.6431372549019608,0.7843137254901961,0.8823529411764706],["uniform1f","u_stopPos[7]",1],["uniform3f","u_stopCol[7]",0.6431372549019608,0.7843137254901961,0.8823529411764706]],"anim":{"playing":false,"speed":1,"fps":0},"palette":["#161719","#003b95","#2f63a5","#5e8ab4","#a4c8e1"],"aspect":1.5};

"use strict";
var PryzmEmbedRuntime = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // lib/embed/runtime.ts
  var runtime_exports = {};
  __export(runtime_exports, {
    createEmbedBackground: () => createEmbedBackground,
    decodeEmbedPayload: () => decodeEmbedPayload
  });

  // lib/embed/payload.ts
  var EMBED_FORMAT_VERSION = 1;
  var EMBED_MULTIPASS_VERSION = 2;
  var SUPPORTED_VERSIONS = [
    EMBED_FORMAT_VERSION,
    EMBED_MULTIPASS_VERSION
  ];
  function isPass(value) {
    if (!value || typeof value !== "object") return false;
    const pass = value;
    if (typeof pass.frag !== "string" || pass.frag.length === 0) return false;
    return Array.isArray(pass.uniforms);
  }
  function parseEmbedPayload(raw) {
    let value = raw;
    if (typeof raw === "string") {
      try {
        value = JSON.parse(raw);
      } catch {
        return null;
      }
    }
    if (!value || typeof value !== "object") return null;
    const candidate = value;
    if (typeof candidate.v !== "number" || !SUPPORTED_VERSIONS.includes(candidate.v)) {
      return null;
    }
    if (typeof candidate.frag !== "string" || candidate.frag.length === 0)
      return null;
    if (!Array.isArray(candidate.uniforms)) return null;
    if (!Array.isArray(candidate.palette)) return null;
    if (typeof candidate.aspect !== "number" || !Number.isFinite(candidate.aspect)) {
      return null;
    }
    const anim = candidate.anim;
    if (!anim || typeof anim.playing !== "boolean" || typeof anim.speed !== "number" || typeof anim.fps !== "number") {
      return null;
    }
    if (candidate.v === EMBED_MULTIPASS_VERSION) {
      if (!Array.isArray(candidate.passes) || candidate.passes.length === 0) {
        return null;
      }
      if (!candidate.passes.every(isPass)) return null;
    }
    if (candidate.pointer !== void 0 && typeof candidate.pointer !== "boolean") {
      return null;
    }
    return candidate;
  }

  // lib/embed/runtime.ts
  var MAX_ANIMATED_INSTANCES = 3;
  var MAX_SIZE_RETRIES = 10;
  var FALLBACK_SIZE = 640;
  var animatingCount = 0;
  function createEmbedBackground(container, payload, options = {}) {
    const TAU = Math.PI * 2;
    const MAX_DELTA = 0.1;
    const ASCII_CHARSET = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
    const ASCII_CHAR_SIZE = 32;
    let speed = options.speed ?? payload.anim.speed;
    const livesWithoutClock = payload.pointer === true;
    let paused = options.paused ?? !(payload.anim.playing || livesWithoutClock);
    let fps = options.fps ?? payload.anim.fps;
    container.style.background = payload.palette.length > 1 ? "linear-gradient(135deg, " + payload.palette.join(", ") + ")" : payload.palette[0] ?? "#000";
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false
    });
    function warn(message) {
      try {
        console.warn("[pryzm-embed] " + message);
      } catch {
      }
    }
    if (!gl) {
      canvas.remove();
      return {
        destroy() {
        },
        setSpeed() {
        },
        setPaused() {
        },
        setFps() {
        },
        rendering: false
      };
    }
    const context = gl;
    let program = null;
    let buffer = null;
    let atlas = null;
    let attrib = -1;
    let uTime = null;
    let uRes = null;
    const passes = [];
    let targets = null;
    let targetWidth = 0;
    let targetHeight = 0;
    const multipass = Array.isArray(payload.passes) && payload.passes.length > 0;
    const wantsPointer = payload.pointer === true;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let mousePrevX = 0.5;
    let mousePrevY = 0.5;
    let mouseVX = 0;
    let mouseVY = 0;
    let mouseDown = 0;
    let mouseInside = 0;
    let mouseAge = 999;
    let mouseLastAt = 0;
    let frameHandle = 0;
    let resizeHandle = 0;
    let warnedZeroSize = false;
    let sizeRetries = 0;
    let clock = 0;
    let accumulator = 0;
    let last = 0;
    let onScreen = true;
    let tabVisible = true;
    let contextLost = false;
    let disposed = false;
    let holdsAnimationSlot = false;
    const motionQuery = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduceMotion = motionQuery ? motionQuery.matches : false;
    const VERTEX_SRC = "#version 300 es\nin vec2 p;\nvoid main(){ gl_Position = vec4(p, 0.0, 1.0); }\n";
    function compile(type, source) {
      const shader = context.createShader(type);
      if (!shader) return null;
      context.shaderSource(shader, source);
      context.compileShader(shader);
      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        warn("shader compile failed: " + context.getShaderInfoLog(shader));
        context.deleteShader(shader);
        return null;
      }
      return shader;
    }
    function buildAtlas() {
      const source = document.createElement("canvas");
      source.width = ASCII_CHARSET.length * ASCII_CHAR_SIZE;
      source.height = ASCII_CHAR_SIZE;
      const ctx = source.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, source.width, source.height);
      ctx.fillStyle = "#ffffff";
      ctx.font = "500 " + Math.round(ASCII_CHAR_SIZE * 0.82) + 'px "Courier New", Courier, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < ASCII_CHARSET.length; i++) {
        ctx.fillText(
          ASCII_CHARSET.charAt(i),
          (i + 0.5) * ASCII_CHAR_SIZE,
          ASCII_CHAR_SIZE * 0.52
        );
      }
      const texture = context.createTexture();
      if (!texture) return null;
      context.activeTexture(context.TEXTURE1);
      context.bindTexture(context.TEXTURE_2D, texture);
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, true);
      context.texImage2D(
        context.TEXTURE_2D,
        0,
        context.RGBA,
        context.RGBA,
        context.UNSIGNED_BYTE,
        source
      );
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_WRAP_S,
        context.CLAMP_TO_EDGE
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_WRAP_T,
        context.CLAMP_TO_EDGE
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_MIN_FILTER,
        context.NEAREST
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_MAG_FILTER,
        context.NEAREST
      );
      return texture;
    }
    function replayUniforms(target = program, calls = payload.uniforms) {
      if (!target) return;
      const dynamic = context;
      for (let i = 0; i < calls.length; i++) {
        const call = calls[i];
        const method = dynamic[call[0]];
        if (typeof method !== "function") continue;
        const location = context.getUniformLocation(target, call[1]);
        if (!location) continue;
        method.call(context, location, ...call.slice(2));
      }
    }
    function createTarget(width, height) {
      const texture = context.createTexture();
      const framebuffer = context.createFramebuffer();
      if (!texture || !framebuffer) return null;
      context.bindTexture(context.TEXTURE_2D, texture);
      context.texImage2D(
        context.TEXTURE_2D,
        0,
        context.RGBA,
        width,
        height,
        0,
        context.RGBA,
        context.UNSIGNED_BYTE,
        null
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_MIN_FILTER,
        context.LINEAR
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_MAG_FILTER,
        context.LINEAR
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_WRAP_S,
        context.CLAMP_TO_EDGE
      );
      context.texParameteri(
        context.TEXTURE_2D,
        context.TEXTURE_WRAP_T,
        context.CLAMP_TO_EDGE
      );
      context.bindFramebuffer(context.FRAMEBUFFER, framebuffer);
      context.framebufferTexture2D(
        context.FRAMEBUFFER,
        context.COLOR_ATTACHMENT0,
        context.TEXTURE_2D,
        texture,
        0
      );
      const ok = context.checkFramebufferStatus(context.FRAMEBUFFER) === context.FRAMEBUFFER_COMPLETE;
      context.bindFramebuffer(context.FRAMEBUFFER, null);
      if (ok) return { framebuffer, texture };
      context.deleteTexture(texture);
      context.deleteFramebuffer(framebuffer);
      return null;
    }
    function releaseTargets() {
      if (!targets) return;
      for (let i = 0; i < targets.length; i++) {
        context.deleteFramebuffer(targets[i].framebuffer);
        context.deleteTexture(targets[i].texture);
      }
      targets = null;
      targetWidth = 0;
      targetHeight = 0;
    }
    function ensureTargets(width, height) {
      if (targets && width === targetWidth && height === targetHeight) return true;
      releaseTargets();
      const a = createTarget(width, height);
      const b = createTarget(width, height);
      const feedback = createTarget(width, height);
      if (!a || !b || !feedback) {
        if (a) context.deleteTexture(a.texture);
        if (b) context.deleteTexture(b.texture);
        warn("could not allocate render targets; falling back to the gradient");
        return false;
      }
      targets = [a, b, feedback];
      targetWidth = width;
      targetHeight = height;
      return true;
    }
    function link(source) {
      const vertex = compile(context.VERTEX_SHADER, VERTEX_SRC);
      const fragment = compile(context.FRAGMENT_SHADER, source);
      if (!vertex || !fragment) return null;
      const linked = context.createProgram();
      if (!linked) return null;
      context.attachShader(linked, vertex);
      context.attachShader(linked, fragment);
      context.linkProgram(linked);
      context.deleteShader(vertex);
      context.deleteShader(fragment);
      if (context.getProgramParameter(linked, context.LINK_STATUS)) return linked;
      warn("program link failed: " + context.getProgramInfoLog(linked));
      context.deleteProgram(linked);
      return null;
    }
    function setup() {
      const vertex = compile(context.VERTEX_SHADER, VERTEX_SRC);
      const fragment = compile(context.FRAGMENT_SHADER, payload.frag);
      if (!vertex || !fragment) return false;
      const linked = context.createProgram();
      if (!linked) return false;
      context.attachShader(linked, vertex);
      context.attachShader(linked, fragment);
      context.linkProgram(linked);
      context.deleteShader(vertex);
      context.deleteShader(fragment);
      if (!context.getProgramParameter(linked, context.LINK_STATUS)) {
        warn("program link failed: " + context.getProgramInfoLog(linked));
        context.deleteProgram(linked);
        return false;
      }
      program = linked;
      context.useProgram(program);
      buffer = context.createBuffer();
      context.bindBuffer(context.ARRAY_BUFFER, buffer);
      context.bufferData(
        context.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        context.STATIC_DRAW
      );
      attrib = context.getAttribLocation(program, "p");
      if (attrib < 0) return false;
      context.enableVertexAttribArray(attrib);
      context.vertexAttribPointer(attrib, 2, context.FLOAT, false, 0, 0);
      context.enable(context.BLEND);
      context.blendFunc(context.SRC_ALPHA, context.ONE_MINUS_SRC_ALPHA);
      let needsAtlas = false;
      for (let i = 0; i < payload.uniforms.length; i++) {
        if (payload.uniforms[i][1] === "u_asciiAtlas") needsAtlas = true;
      }
      if (needsAtlas) atlas = buildAtlas();
      uTime = context.getUniformLocation(program, "u_time");
      uRes = context.getUniformLocation(program, "u_res");
      replayUniforms();
      if (multipass) {
        const declared = payload.passes ?? [];
        for (let i = 0; i < declared.length; i++) {
          const linkedPass = link(declared[i].frag);
          if (!linkedPass) return false;
          const pass = {
            program: linkedPass,
            uniforms: declared[i].uniforms,
            speed: declared[i].speed
          };
          passes.push(pass);
        }
        for (let i = 0; i < passes.length; i++) {
          context.useProgram(passes[i].program);
          const passAttrib = context.getAttribLocation(passes[i].program, "p");
          if (passAttrib >= 0) {
            context.enableVertexAttribArray(passAttrib);
            context.vertexAttribPointer(passAttrib, 2, context.FLOAT, false, 0, 0);
          }
          replayUniforms(passes[i].program, passes[i].uniforms);
        }
        context.useProgram(program);
      }
      return true;
    }
    function drawPass(target, into, src, prev, passSpeed = 1) {
      context.bindFramebuffer(context.FRAMEBUFFER, into ? into.framebuffer : null);
      context.viewport(0, 0, targetWidth, targetHeight);
      context.useProgram(target);
      const res = context.getUniformLocation(target, "u_res");
      if (res) context.uniform2f(res, targetWidth, targetHeight);
      const time = context.getUniformLocation(target, "u_time");
      if (time) context.uniform1f(time, clock * passSpeed);
      if (wantsPointer) {
        const uMouse = context.getUniformLocation(target, "u_mouse");
        if (uMouse) context.uniform2f(uMouse, mouseX, mouseY);
        const uPrev2 = context.getUniformLocation(target, "u_mousePrev");
        if (uPrev2) context.uniform2f(uPrev2, mousePrevX, mousePrevY);
        const uVel = context.getUniformLocation(target, "u_mouseVel");
        if (uVel) context.uniform2f(uVel, mouseVX, mouseVY);
        const uDown = context.getUniformLocation(target, "u_mouseDown");
        if (uDown) context.uniform1f(uDown, mouseDown);
        const uIn = context.getUniformLocation(target, "u_mouseInside");
        if (uIn) context.uniform1f(uIn, mouseInside);
        const uAge = context.getUniformLocation(target, "u_mouseAge");
        if (uAge) context.uniform1f(uAge, mouseAge);
      }
      context.activeTexture(context.TEXTURE0);
      context.bindTexture(context.TEXTURE_2D, src ? src.texture : null);
      const uSrc = context.getUniformLocation(target, "u_src");
      if (uSrc) context.uniform1i(uSrc, 0);
      context.activeTexture(context.TEXTURE1);
      context.bindTexture(context.TEXTURE_2D, prev ? prev.texture : null);
      const uPrev = context.getUniformLocation(target, "u_prev");
      if (uPrev) context.uniform1i(uPrev, 1);
      if (atlas) {
        context.activeTexture(context.TEXTURE3);
        context.bindTexture(context.TEXTURE_2D, atlas);
        const uAtlas = context.getUniformLocation(target, "u_asciiAtlas");
        if (uAtlas) context.uniform1i(uAtlas, 3);
      }
      context.drawArrays(context.TRIANGLES, 0, 3);
    }
    function draw() {
      if (!program || contextLost) return;
      if (!multipass) {
        if (uTime) context.uniform1f(uTime, clock);
        context.drawArrays(context.TRIANGLES, 0, 3);
        return;
      }
      if (!ensureTargets(canvas.width, canvas.height)) return;
      const set = targets;
      let current = set[0];
      let spare = set[1];
      const feedback = set[2];
      context.bindFramebuffer(context.FRAMEBUFFER, current.framebuffer);
      context.viewport(0, 0, targetWidth, targetHeight);
      context.clearColor(0, 0, 0, 1);
      context.clear(context.COLOR_BUFFER_BIT);
      for (let i = 0; i < passes.length; i++) {
        drawPass(passes[i].program, spare, current, feedback, passes[i].speed);
        const swap = current;
        current = spare;
        spare = swap;
      }
      drawPass(program, null, current, null);
      drawPass(program, feedback, current, null);
      context.bindFramebuffer(context.FRAMEBUFFER, null);
    }
    function applySize() {
      resizeHandle = 0;
      if (disposed) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      let measuredWidth = rect.width || container.clientWidth;
      let measuredHeight = rect.height || container.clientHeight;
      if (!measuredWidth || !measuredHeight) {
        if (sizeRetries < MAX_SIZE_RETRIES) {
          sizeRetries++;
          requestResize();
          return;
        }
        const aspect = payload.aspect > 0 ? payload.aspect : 1;
        if (measuredWidth && !measuredHeight)
          measuredHeight = measuredWidth / aspect;
        else if (measuredHeight && !measuredWidth)
          measuredWidth = measuredHeight * aspect;
        else {
          measuredWidth = FALLBACK_SIZE;
          measuredHeight = FALLBACK_SIZE / aspect;
        }
        if (!warnedZeroSize) {
          warnedZeroSize = true;
          console.warn(
            "[Pryzm] The background's container measured " + Math.round(rect.width) + "\xD7" + Math.round(rect.height) + "px when it mounted, so the canvas size was derived from the look's aspect instead. Give the container an explicit size \u2014 e.g. style={{ width: 500, height: 400 }} \u2014 for a pixel-exact render."
          );
        }
      } else {
        sizeRetries = 0;
      }
      const width = Math.max(1, Math.round(measuredWidth * ratio));
      const height = Math.max(1, Math.round(measuredHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.viewport(0, 0, width, height);
      if (program) {
        context.useProgram(program);
        if (uRes) context.uniform2f(uRes, width, height);
      }
      if (multipass && targets && (width !== targetWidth || height !== targetHeight)) {
        releaseTargets();
      }
      draw();
    }
    function requestResize() {
      if (resizeHandle || disposed) return;
      resizeHandle = requestAnimationFrame(applySize);
    }
    function shouldAnimate() {
      return (
        // A pointer look keeps drawing whether or not its clock runs.
        // Everything else still applies, so it stops off-screen, in a hidden tab
        // and under reduced-motion like any other animating background.
        (payload.anim.playing || livesWithoutClock) && !paused && !reduceMotion && onScreen && tabVisible && !contextLost && !disposed
      );
    }
    function frame(now) {
      if (!shouldAnimate()) {
        frameHandle = 0;
        return;
      }
      frameHandle = requestAnimationFrame(frame);
      const delta = Math.min((now - last) / 1e3, MAX_DELTA);
      last = now;
      accumulator += delta;
      if (fps > 0 && accumulator < 1 / fps) return;
      if (wantsPointer) {
        const decay = Math.exp(-accumulator * 6);
        mouseVX *= decay;
        mouseVY *= decay;
        mouseAge += accumulator;
      }
      if (payload.anim.playing) clock = (clock + accumulator * speed) % TAU;
      accumulator = 0;
      draw();
      if (wantsPointer) {
        mousePrevX = mouseX;
        mousePrevY = mouseY;
      }
    }
    function start() {
      if (frameHandle || !shouldAnimate()) return;
      if (!holdsAnimationSlot) {
        if (animatingCount >= MAX_ANIMATED_INSTANCES) return;
        animatingCount++;
        holdsAnimationSlot = true;
      }
      last = performance.now();
      accumulator = 0;
      frameHandle = requestAnimationFrame(frame);
    }
    function stop() {
      if (holdsAnimationSlot) {
        animatingCount--;
        holdsAnimationSlot = false;
      }
      if (!frameHandle) return;
      cancelAnimationFrame(frameHandle);
      frameHandle = 0;
    }
    const ready = setup();
    applySize();
    const intersection = typeof IntersectionObserver === "function" ? new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      if (onScreen) start();
      else stop();
    }) : null;
    intersection?.observe(container);
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(requestResize) : null;
    resizeObserver?.observe(container);
    function onVisibility() {
      tabVisible = document.visibilityState !== "hidden";
      if (tabVisible) start();
      else stop();
    }
    function onMotionChange() {
      reduceMotion = motionQuery ? motionQuery.matches : false;
      if (reduceMotion) {
        stop();
        draw();
      } else {
        start();
      }
    }
    function onLost(event) {
      event.preventDefault();
      contextLost = true;
      stop();
    }
    function onRestored() {
      contextLost = false;
      program = null;
      passes.length = 0;
      targets = null;
      targetWidth = 0;
      targetHeight = 0;
      if (setup()) {
        applySize();
        start();
      } else {
        warn("context restore failed; leaving the CSS fallback in place");
      }
    }
    function onPointerMove(event) {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      if (mouseInside) {
        const dt = Math.max((event.timeStamp - mouseLastAt) / 1e3, 1 / 240);
        mouseVX = (x - mouseX) / dt;
        mouseVY = (y - mouseY) / dt;
      }
      mouseX = x;
      mouseY = y;
      mouseInside = 1;
      mouseAge = 0;
      mouseLastAt = event.timeStamp;
    }
    function onPointerDown(event) {
      onPointerMove(event);
      mouseDown = 1;
    }
    function onPointerUp() {
      mouseDown = 0;
    }
    function onPointerLeave() {
      mouseInside = 0;
      mouseDown = 0;
      mouseVX = 0;
      mouseVY = 0;
    }
    if (wantsPointer) {
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerdown", onPointerDown);
      container.addEventListener("pointerup", onPointerUp);
      container.addEventListener("pointercancel", onPointerUp);
      container.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery?.addEventListener("change", onMotionChange);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    if (ready) start();
    return {
      destroy() {
        disposed = true;
        stop();
        if (resizeHandle) cancelAnimationFrame(resizeHandle);
        intersection?.disconnect();
        resizeObserver?.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        motionQuery?.removeEventListener("change", onMotionChange);
        if (wantsPointer) {
          container.removeEventListener("pointermove", onPointerMove);
          container.removeEventListener("pointerdown", onPointerDown);
          container.removeEventListener("pointerup", onPointerUp);
          container.removeEventListener("pointercancel", onPointerUp);
          container.removeEventListener("pointerleave", onPointerLeave);
        }
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        if (program) context.deleteProgram(program);
        for (let i = 0; i < passes.length; i++) {
          context.deleteProgram(passes[i].program);
        }
        passes.length = 0;
        releaseTargets();
        if (buffer) context.deleteBuffer(buffer);
        if (atlas) context.deleteTexture(atlas);
        context.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      },
      setSpeed(next) {
        speed = next;
      },
      setPaused(next) {
        paused = next;
        if (paused) stop();
        else start();
      },
      setFps(next) {
        fps = next;
      },
      rendering: ready
    };
  }
  async function decodeEmbedPayload(data) {
    const trimmed = data.trim();
    if (trimmed.startsWith("{")) return parseEmbedPayload(trimmed);
    try {
      const binary = atob(trimmed);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
      return parseEmbedPayload(await new Response(stream).text());
    } catch {
      return null;
    }
  }
  return __toCommonJS(runtime_exports);
})();
const createEmbedBackground = PryzmEmbedRuntime.createEmbedBackground;

  // MLILY U: one background per sale card (lib-sale__bg). opts = { u_angle: radians, u_seed: n, … } overrides any of the look's single-value settings by name. Returns the instance (destroy()).
  window.MLILY_SALE_BG = function (el, opts) {
    var p = PAYLOAD;
    if (opts) {
      p = JSON.parse(JSON.stringify(PAYLOAD));
      p.uniforms.forEach(function (u) { if (typeof opts[u[1]] === "number") u[2] = opts[u[1]]; });
    }
    return createEmbedBackground(el, p);
  };
})();
