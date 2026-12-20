/**
 * Generates the standalone, self-contained HTML artifact: katedral_vts_60s.html
 * Implements the full 60-second, 6-act cinematic experience of KATEDRAL — The Sealed World
 * with interactive camera, exploded core, KAT-01..KAT-06 clues, procedural Web Audio score,
 * and live WebM recorder.
 */

export function buildStandaloneKatedralHtml(): string {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KATEDRAL — The Sealed World · 60s · VERBUM Tech Solution</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --ob: #0a0b0e;
      --pan: #131118;
      --lin: #262233;
      --tx: #e9e6f2;
      --tx2: #a49ec2;
      --na: #ff7a1a;
      --or: #f0b429;
      --mo: #8b5cf6;
      --cy: #37c8e0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      background: var(--ob); color: var(--tx);
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    #stage { position: fixed; inset: 0; width: 100%; height: 100%; }
    header {
      position: fixed; inset: 0 0 auto 0; z-index: 20;
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 24px;
      background: linear-gradient(to bottom, rgba(10,11,14,0.92), transparent);
      pointer-events: none;
    }
    header > * { pointer-events: auto; }
    .brand {
      font-family: 'Cinzel', Georgia, serif; font-size: 16px; font-weight: 600;
      letter-spacing: 0.24em; color: var(--tx);
    }
    .actions { display: flex; align-items: center; gap: 10px; }
    button.btn {
      font-family: inherit; font-size: 12px; font-weight: 500;
      color: var(--tx); background: rgba(15,13,20,0.94);
      border: 1px solid var(--lin); border-radius: 6px;
      padding: 7px 13px; cursor: pointer; white-space: nowrap;
      transition: border-color 150ms ease, color 150ms ease;
    }
    button.btn:hover { border-color: rgba(240,180,41,0.65); color: var(--or); }
    button.btn.primary {
      background: var(--or); color: #0a0b0e; border-color: var(--or); font-weight: 600;
    }
    button.btn.primary:hover { background: #ffbe42; }
    #act-banner {
      position: fixed; left: 50%; top: 64px; transform: translateX(-50%);
      z-index: 15; text-align: center; pointer-events: none;
      transition: opacity 400ms ease;
    }
    #act-label {
      font-family: 'JetBrains Mono', monospace; font-size: 11px;
      letter-spacing: 0.22em; color: var(--or);
    }
    #act-desc {
      margin-top: 4px; font-size: 12px; color: rgba(233,230,242,0.82);
      max-width: 520px; padding: 0 16px;
    }
    #finale {
      position: fixed; inset: 0; z-index: 16; pointer-events: none;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; opacity: 0; transition: opacity 1100ms ease;
      background: radial-gradient(circle at center, rgba(10,11,14,0.45), rgba(10,11,14,0.12) 60%, transparent);
    }
    #finale.visible { opacity: 1; }
    #finale h1 {
      font-family: 'Cinzel', Georgia, serif; font-weight: 600;
      font-size: clamp(2.6rem, 7vw, 5.2rem); letter-spacing: 0.34em;
      color: var(--tx);
    }
    #finale .vts {
      margin-top: 10px; font-family: 'JetBrains Mono', monospace;
      font-size: 13px; letter-spacing: 0.34em; color: var(--or);
    }
    #finale .line {
      width: 120px; height: 1px; background: rgba(240,180,41,0.55); margin: 18px auto;
    }
    #finale .quote {
      font-size: 13px; letter-spacing: 0.24em; color: var(--tx2);
    }
    #dock {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      width: min(860px, 94vw); z-index: 25;
      background: rgba(15,13,20,0.96); border: 1px solid var(--lin);
      border-radius: 10px; padding: 12px 16px;
      transition: transform 280ms ease;
    }
    #dock.hidden { transform: translate(-50%, calc(100% + 20px)); }
    .row { display: flex; align-items: center; gap: 10px; }
    #time-readout {
      font-family: 'JetBrains Mono', monospace; font-size: 12px;
      color: var(--tx); white-space: nowrap; min-width: 88px; text-align: right;
      font-variant-numeric: tabular-nums;
    }
    input[type="range"] {
      flex: 1; -webkit-appearance: none; appearance: none; height: 3px;
      background: var(--lin); border-radius: 99px; cursor: pointer;
    }
    input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none; width: 13px; height: 13px; border-radius: 99px;
      background: var(--or); border: 2px solid var(--ob);
    }
    .acts {
      display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-top: 10px;
    }
    .act-btn {
      text-align: left; background: var(--pan); border: 1px solid var(--lin);
      border-radius: 6px; padding: 6px 8px; color: var(--tx2); cursor: pointer;
      font-size: 10.5px; transition: border-color 150ms ease;
    }
    .act-btn.active { border-color: var(--or); color: var(--tx); background: rgba(240,180,41,0.1); }
    .act-btn b {
      display: block; font-family: 'JetBrains Mono', monospace;
      font-size: 10px; color: var(--or); margin-bottom: 2px;
    }
    #clue-toast {
      position: fixed; bottom: 130px; left: 50%; transform: translateX(-50%);
      z-index: 24; background: rgba(19,17,24,0.95); border: 1px solid var(--lin);
      border-radius: 8px; padding: 8px 14px; font-size: 12px; color: var(--tx2);
      display: none; max-width: 90vw; text-align: center;
    }
    @media (max-width: 680px) {
      .acts { grid-template-columns: repeat(3, 1fr); }
      header { padding: 12px 16px; }
    }
  </style>
</head>
<body>
  <div id="stage"></div>

  <header>
    <div class="brand">KATEDRAL</div>
    <div class="actions">
      <button class="btn" id="btn-audio" type="button">Sonido off</button>
      <button class="btn" id="btn-record" type="button">Grabar WebM</button>
      <button class="btn" id="btn-hud" type="button">Ocultar (H)</button>
      <button class="btn primary" id="btn-premiere" type="button">Estreno 60s</button>
    </div>
  </header>

  <div id="act-banner">
    <div id="act-label">ACTO I · LA APARICIÓN</div>
    <div id="act-desc">La cámara atraviesa el umbral de obsidiana y el núcleo suspendido emerge en el centro.</div>
  </div>

  <div id="finale">
    <h1>KATEDRAL</h1>
    <div class="vts">VERBUM TECH SOLUTION</div>
    <div class="line"></div>
    <div class="quote">CADA CONEXIÓN ABRE UNA POSIBILIDAD.</div>
  </div>

  <div id="clue-toast"></div>

  <div id="dock">
    <div class="row">
      <button class="btn primary" id="btn-play" type="button">Pausar</button>
      <button class="btn" id="btn-restart" type="button">00s</button>
      <input type="range" id="scrubber" min="0" max="60" step="0.05" value="0" aria-label="Línea de tiempo 60 segundos" />
      <span id="time-readout">00:00 / 01:00</span>
    </div>
    <div class="acts" id="acts-grid"></div>
  </div>

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
      }
    }
  </script>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

    const TOTAL = 60;
    const ACTS = [
      { i: 0, r: 'I', t: 'La aparición', s: 0, e: 8, exp: 0.0, d: 'La cámara atraviesa el umbral de obsidiana. La arquitectura emerge y el núcleo domina el centro.' },
      { i: 1, r: 'II', t: 'Capas del núcleo', s: 8, e: 18, exp: 0.88, d: 'La esfera se abre en capas revelando una estructura interior deliberadamente incompleta (KAT-01).' },
      { i: 2, r: 'III', t: 'Órbita periférica', s: 18, e: 30, exp: 0.44, d: 'Cápsulas y conductos aparecen: algunos activos, otros interrumpidos en la penumbra (KAT-05).' },
      { i: 3, r: 'IV', t: 'Interior y cámaras', s: 30, e: 42, exp: 0.24, d: 'Recorrido junto al acceso del propietario (KAT-03), el diario (KAT-04) y el anillo de auditoría (KAT-02).' },
      { i: 4, r: 'V', t: 'Símbolo incompleto', s: 42, e: 53, exp: 0.64, d: 'Las conexiones se intensifican y el glifo inacabado (KAT-06) se insinúa durante unos instantes.' },
      { i: 5, r: 'VI', t: 'KATEDRAL', s: 53, e: 60, exp: 0.12, d: 'La arquitectura completa queda suspendida ante la cámara en composición 16:9.' }
    ];

    const KEYFRAMES = [
      { t: 0, p: [0, 4.5, 34.5], g: [0, 6.6, 0], f: 46 },
      { t: 4.5, p: [0.8, 5.2, 22.8], g: [0, 6.5, 0], f: 44 },
      { t: 8, p: [3.4, 6.8, 14.8], g: [0, 6.4, 0], f: 42 },
      { t: 12.5, p: [7.4, 8.2, 9.2], g: [0.5, 6.4, 0.2], f: 39 },
      { t: 18, p: [9.6, 9.6, 6.8], g: [0, 6.4, 0], f: 41 },
      { t: 22.5, p: [24.5, 12.4, 14.2], g: [2.0, 5.0, 0], f: 46 },
      { t: 27, p: [18.5, 13.8, -16.8], g: [0, 4.8, 0], f: 47 },
      { t: 30, p: [12.2, 10.2, -21.2], g: [0, 4.6, -4.0], f: 46 },
      { t: 33.8, p: [17.4, 5.4, -7.2], g: [12.2, 3.0, -12.2], f: 43 },
      { t: 37.8, p: [-4.8, 8.4, -18.2], g: [-12.0, 2.8, -12.0], f: 43 },
      { t: 42, p: [-14.8, 9.4, 8.2], g: [-2.0, 6.2, 1.5], f: 42 },
      { t: 47, p: [-4.2, 7.4, 13.2], g: [0, 6.4, 2.4], f: 41 },
      { t: 53, p: [0.4, 7.2, 14.6], g: [0, 6.4, 0], f: 42 },
      { t: 56.8, p: [0, 10.4, 25.4], g: [0, 6.6, 0], f: 45 },
      { t: 60, p: [0, 11.8, 29.8], g: [0, 6.8, 0], f: 46 }
    ];

    const stage = document.getElementById('stage');
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07070c);
    scene.fog = new THREE.FogExp2(0x07070c, 0.0115);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.045).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.25, 220);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.56;

    // Materials (exact KATEDRAL palette)
    const matFloor = new THREE.MeshStandardMaterial({ color: 0x15131c, roughness: 0.48, metalness: 0.2 });
    const matMetal = new THREE.MeshPhysicalMaterial({ color: 0x1f1c2b, metalness: 0.88, roughness: 0.34 });
    const matGold = new THREE.MeshPhysicalMaterial({ color: 0xf0b429, metalness: 0.94, roughness: 0.22 });
    const matGoldGlow = new THREE.MeshStandardMaterial({ color: 0xf0b429, emissive: 0xf0b429, emissiveIntensity: 1.5 });
    const matOrangeGlow = new THREE.MeshStandardMaterial({ color: 0xff8a2b, emissive: 0xff7a1a, emissiveIntensity: 2.1 });
    const matPurpleGlow = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x6d3ae0, emissiveIntensity: 1.3 });
    const matCyanGlow = new THREE.MeshStandardMaterial({ color: 0x37c8e0, emissive: 0x25adc5, emissiveIntensity: 1.1 });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0x1b1628, metalness: 0.08, roughness: 0.08, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false
    });
    const matVoid = new THREE.MeshStandardMaterial({ color: 0x0b0a10, roughness: 0.86, metalness: 0.3 });

    // Lighting
    scene.add(new THREE.HemisphereLight(0x6e6a9c, 0x16111c, 0.72));
    const key = new THREE.DirectionalLight(0xffe1b5, 2.35); key.position.set(22, 34, 24); scene.add(key);
    const rim = new THREE.DirectionalLight(0x8b5cf6, 1.45); rim.position.set(-28, 18, -26); scene.add(rim);
    const cyanFill = new THREE.DirectionalLight(0x37c8e0, 0.65); cyanFill.position.set(30, 9, -12); scene.add(cyanFill);
    const coreLight = new THREE.PointLight(0xff8a2b, 62, 38, 2); coreLight.position.set(0, 6.4, 0); scene.add(coreLight);

    // KATEDRAL_CORE
    const core = new THREE.Group();
    core.name = 'KATEDRAL_CORE';
    core.position.set(0, 6.4, 0);
    scene.add(core);

    const heartMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPulse: { value: 0 } },
      vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform float uTime,uPulse; varying vec3 vN,vV,vP; void main(){ float ndv=max(dot(normalize(vN),normalize(vV)),0.); float f=pow(1.-ndv,2.2); float b=sin(vP.y*10.-uTime*1.4)*.5+.5; vec3 c=mix(vec3(.29,.08,.03),vec3(1.,.48,.1),ndv*mix(.5,1.,b)+.22); c=mix(c,vec3(.94,.71,.16),f*(.85+uPulse*.25)); gl_FragColor=vec4(c*(1.15+uPulse*.25),.96); }',
      transparent: true
    });
    const heart = new THREE.Mesh(new THREE.SphereGeometry(1.18, 36, 28), heartMat);
    core.add(heart);

    const innerCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.92, 1), 1),
      new THREE.LineBasicMaterial({ color: 0xf0b429, transparent: true, opacity: 0.62 })
    );
    core.add(innerCage);

    const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.095, 16, 96), matGold); r1.rotation.x = Math.PI * 0.36; core.add(r1);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.11, 18, 96), matMetal); r2.rotation.y = Math.PI * 0.22; core.add(r2);
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(3.48, 0.13, 18, 112), matMetal); r3.rotation.x = Math.PI * 0.52; core.add(r3);

    const petals = [];
    const shell = new THREE.Group();
    core.add(shell);
    for (let r = 0; r < 2; r++) {
      const ts = r === 0 ? 0.26 : Math.PI * 0.55;
      const tl = Math.PI * 0.5 - 0.31;
      for (let c = 0; c < 4; c++) {
        const ps = c * (Math.PI / 2) + 0.06;
        const pl = Math.PI / 2 - 0.12;
        const mp = ps + pl * 0.5, mt = ts + tl * 0.5;
        const dir = new THREE.Vector3(Math.sin(mt)*Math.cos(mp), Math.cos(mt), Math.sin(mt)*Math.sin(mp)).normalize();
        const isGap = r === 0 && c === 0;
        const piv = new THREE.Group();
        if (isGap) {
          const arc = new THREE.Mesh(new THREE.SphereGeometry(3.16, 18, 10, ps, pl * 0.42, ts, tl * 0.65), matVoid);
          piv.add(arc);
          const rimLine = new THREE.LineSegments(new THREE.EdgesGeometry(arc.geometry, 12), new THREE.LineBasicMaterial({ color: 0xff7a1a }));
          piv.add(rimLine);
        } else {
          const g = new THREE.Mesh(new THREE.SphereGeometry(3.16, 22, 14, ps, pl, ts, tl), matGlass);
          piv.add(g);
          const band = new THREE.Mesh(new THREE.SphereGeometry(3.22, 22, 8, ps + 0.03, pl - 0.06, ts + tl * 0.78, tl * 0.2), matMetal);
          piv.add(band);
          const trim = new THREE.Mesh(new THREE.SphereGeometry(3.24, 18, 6, ps + 0.04, pl - 0.08, ts + tl * 0.12, 0.035), matGold);
          piv.add(trim);
        }
        shell.add(piv);
        petals.push({ piv, dir, isGap });
      }
    }

    // KATEDRAL_ARCHITECTURE
    const arch = new THREE.Group(); arch.name = 'KATEDRAL_ARCHITECTURE'; scene.add(arch);
    const abyss = new THREE.Mesh(new THREE.CircleGeometry(96, 64), matVoid); abyss.rotation.x = -Math.PI/2; abyss.position.y = -0.35; arch.add(abyss);
    const d1 = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 16, 0.36, 48), matFloor); d1.position.y = -0.18; arch.add(d1);
    const d2 = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 11.4, 0.28, 48), matFloor); d2.position.y = 0.14; arch.add(d2);
    const d3 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.1, 0.22, 48), matMetal); d3.position.y = 0.39; arch.add(d3);
    const well = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.08, 12, 72), matGoldGlow); well.rotation.x = Math.PI/2; well.position.y = 0.52; arch.add(well);
    const walk = new THREE.Mesh(new THREE.RingGeometry(17.2, 21.8, 64), matFloor); walk.rotation.x = -Math.PI/2; arch.add(walk);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cg = new THREE.Group();
      cg.position.set(Math.cos(a)*16.4, 0, Math.sin(a)*16.4);
      cg.lookAt(0, 0, 0);
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 2.4), matFloor); base.position.y = 0.55; cg.add(base);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.18, 16.2, 1.38), matMetal); shaft.position.y = 9.2; cg.add(shaft);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.85, 2.4), matGold); cap.position.y = 17.65; cg.add(cap);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.09, 13.2, 0.09), i%2===0 ? matGoldGlow : matPurpleGlow); slit.position.set(0, 9.5, 1.36); cg.add(slit);
      arch.add(cg);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a)*16.4, 17.4, Math.sin(a)*16.4),
        new THREE.Vector3(Math.cos(a)*11.8, 23.4, Math.sin(a)*11.8),
        new THREE.Vector3(Math.cos(a)*6.2, 26.8, Math.sin(a)*6.2)
      ]);
      arch.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.34, 8, false), matMetal));
    }

    const orb1 = new THREE.Mesh(new THREE.TorusGeometry(24.5, 0.22, 10, 96), matMetal); orb1.rotation.x = Math.PI/2; orb1.position.y = 9.2; arch.add(orb1);
    const orb2 = new THREE.Mesh(new THREE.TorusGeometry(28.5, 0.16, 10, 96), matGold); orb2.rotation.x = Math.PI/2; orb2.position.y = 14.8; arch.add(orb2);

    // Entrance slatted gates (#puertas)
    const gateL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 10.6, 0.36), matMetal); gateL.position.set(-1.95, 5.3, 23.5); arch.add(gateL);
    const gateR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 10.6, 0.36), matMetal); gateR.position.set(1.95, 5.3, 23.5); arch.add(gateR);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.95, 1.65), matGold); lintel.position.set(0, 11.4, 23.5); arch.add(lintel);

    // Audit Ring (KAT-02)
    const audit = new THREE.Group(); audit.position.set(0, 6.4, 0); audit.rotation.x = 0.11; scene.add(audit);
    for (let i = 0; i < 24; i++) {
      const a = (i/24)*Math.PI*2;
      const broken = i===4 || i===11 || i===19;
      const off = i===5 || i===12;
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.34), broken ? matVoid : off ? matPurpleGlow : matGoldGlow);
      blk.position.set(Math.cos(a)*(6.2+(off?0.42:0)), off?0.36:broken?-0.28:0, Math.sin(a)*(6.2+(off?0.42:0)));
      blk.lookAt(0, blk.position.y, 0);
      audit.add(blk);
    }

    // Peripheral capsules (KAT-05)
    for (let i = 0; i < 8; i++) {
      const a = (i/8)*Math.PI*2;
      if (i === 7) continue; // reserved empty bay
      const active = i % 2 === 0;
      const x = Math.cos(a)*19.5, z = Math.sin(a)*19.5;
      const pod = new THREE.Group(); pod.position.set(x, 0, z);
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.4, 20), matFloor); pl.position.y = 0.2; pod.add(pl);
      const dm = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.28, 3.1, 20, 1, true), matGlass); dm.position.y = 1.95; pod.add(dm);
      const art = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), active ? matCyanGlow : matVoid); art.position.y = 1.95; pod.add(art);
      scene.add(pod);
      if (active) {
        const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x,3.6,z), new THREE.Vector3(x*.52,7.6,z*.52), new THREE.Vector3(Math.cos(a)*3.7,6.4,Math.sin(a)*3.7)]);
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(c, 22, 0.036, 6, false), matCyanGlow));
      }
    }

    // Owner Chamber (KAT-03) & Memory Diary (KAT-04)
    const owner = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 3.2), matMetal);
    owner.position.set(-12.6, 2.6, -12.6); owner.lookAt(0, 2.6, 0); scene.add(owner);
    const diaryGroup = new THREE.Group(); diaryGroup.position.set(12.6, 0, -12.4); diaryGroup.lookAt(0, 0, 0); scene.add(diaryGroup);
    for (let i = 0; i < 7; i++) {
      const slab = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.6), i < 4 ? matGoldGlow : matVoid);
      slab.position.set((i-3)*0.9, 2.8, i%2===0?0.3:-0.25);
      diaryGroup.add(slab);
    }

    // Incomplete Glyph (KAT-06) revealed during Act V
    const glyphMat = new THREE.MeshBasicMaterial({ color: 0xf0b429, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glyph = new THREE.Group(); glyph.position.set(0, 6.4, 4.3); scene.add(glyph);
    const bg = new THREE.BoxGeometry(3.8, 0.16, 0.16);
    const s1 = new THREE.Mesh(bg, glyphMat); s1.position.set(-1.35, 1.35, 0); s1.rotation.z = Math.PI*0.25; glyph.add(s1);
    const s2 = new THREE.Mesh(bg, glyphMat); s2.position.set(1.35, 1.35, 0); s2.rotation.z = -Math.PI*0.25; glyph.add(s2);
    const s3 = new THREE.Mesh(bg, glyphMat); s3.position.set(-1.35, -1.35, 0); s3.rotation.z = -Math.PI*0.25; glyph.add(s3);

    // Dust points
    const ptsPos = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      const rr = 8 + Math.random()*42, aa = Math.random()*Math.PI*2;
      ptsPos[i*3] = Math.cos(aa)*rr; ptsPos[i*3+1] = 0.8 + Math.random()*26; ptsPos[i*3+2] = Math.sin(aa)*rr;
    }
    const ptsGeo = new THREE.BufferGeometry(); ptsGeo.setAttribute('position', new THREE.BufferAttribute(ptsPos, 3));
    const dust = new THREE.Points(ptsGeo, new THREE.PointsMaterial({ color: 0xd9c28a, size: 0.14, transparent: true, opacity: 0.42, depthWrite: false }));
    scene.add(dust);

    // Camera Curves
    const posCurve = new THREE.CatmullRomCurve3(KEYFRAMES.map(k => new THREE.Vector3(...k.p)), false, 'catmullrom', 0.35);
    const tgtCurve = new THREE.CatmullRomCurve3(KEYFRAMES.map(k => new THREE.Vector3(...k.g)), false, 'catmullrom', 0.35);

    // Procedural Web Audio API Score
    let audioCtx = null, masterGain = null, droneGain = null, chordGain = null, audioOn = false;
    function ensureAudio() {
      if (audioCtx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain(); masterGain.gain.value = 0; masterGain.connect(audioCtx.destination);
      droneGain = audioCtx.createGain(); droneGain.gain.value = 0.24; droneGain.connect(masterGain);
      chordGain = audioCtx.createGain(); chordGain.gain.value = 0; chordGain.connect(masterGain);
      const d1o = audioCtx.createOscillator(); d1o.type = 'sawtooth'; d1o.frequency.value = 65.41;
      const fl = audioCtx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 160;
      d1o.connect(fl); fl.connect(droneGain); d1o.start();
      [130.81, 196.0, 293.66, 329.63].forEach(fr => {
        const o = audioCtx.createOscillator(); o.type = 'triangle'; o.frequency.value = fr;
        o.connect(chordGain); o.start();
      });
    }

    // UI Binding
    let playing = true, cinema = true, timeSec = 0, explodeCur = 0, lastAct = -1;
    const btnPlay = document.getElementById('btn-play');
    const btnAudio = document.getElementById('btn-audio');
    const btnHud = document.getElementById('btn-hud');
    const btnRecord = document.getElementById('btn-record');
    const scrubber = document.getElementById('scrubber');
    const readout = document.getElementById('time-readout');
    const actBanner = document.getElementById('act-banner');
    const actLabel = document.getElementById('act-label');
    const actDesc = document.getElementById('act-desc');
    const finale = document.getElementById('finale');
    const dock = document.getElementById('dock');
    const actsGrid = document.getElementById('acts-grid');

    ACTS.forEach(a => {
      const b = document.createElement('button');
      b.className = 'act-btn'; b.type = 'button';
      b.innerHTML = '<b>ACTO ' + a.r + ' · ' + a.s + 's</b>' + a.t;
      b.onclick = () => { timeSec = a.s; cinema = true; };
      actsGrid.appendChild(b);
    });

    btnPlay.onclick = () => { playing = !playing; btnPlay.textContent = playing ? 'Pausar' : 'Reproducir'; };
    document.getElementById('btn-restart').onclick = () => { timeSec = 0; cinema = true; playing = true; btnPlay.textContent = 'Pausar'; };
    document.getElementById('btn-premiere').onclick = () => {
      timeSec = 0; cinema = true; playing = true; btnPlay.textContent = 'Pausar'; dock.classList.add('hidden');
    };
    btnHud.onclick = () => { dock.classList.toggle('hidden'); btnHud.textContent = dock.classList.contains('hidden') ? 'Mostrar (H)' : 'Ocultar (H)'; };
    btnAudio.onclick = async () => {
      ensureAudio(); if (!audioCtx) return;
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      audioOn = !audioOn;
      masterGain.gain.setTargetAtTime(audioOn ? 0.34 : 0, audioCtx.currentTime, 0.25);
      btnAudio.textContent = audioOn ? 'Sonido on' : 'Sonido off';
    };

    let recorder = null;
    btnRecord.onclick = () => {
      if (recorder && recorder.state !== 'inactive') { recorder.stop(); return; }
      if (!('MediaRecorder' in window)) return;
      const stream = renderer.domElement.captureStream(30);
      const chunks = [];
      recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
        const a = document.createElement('a'); a.href = url; a.download = 'katedral_vts_60s.webm'; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        btnRecord.textContent = 'Grabar WebM';
      };
      timeSec = 0; cinema = true; playing = true; btnPlay.textContent = 'Pausar';
      recorder.start(400); btnRecord.textContent = 'Detener y bajar';
    };

    scrubber.oninput = e => { timeSec = Number(e.target.value); cinema = true; };
    controls.addEventListener('start', () => { cinema = false; });
    window.addEventListener('keydown', e => {
      if (e.key === 'h' || e.key === 'H') btnHud.click();
      if (e.code === 'Space') { e.preventDefault(); btnPlay.click(); }
    });
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const tmpP = new THREE.Vector3(), tmpG = new THREE.Vector3();
    let last = performance.now();
    function tick() {
      requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (playing) { timeSec += dt; if (timeSec >= TOTAL) timeSec = 0; }

      const act = ACTS.slice().reverse().find(a => timeSec >= a.s) || ACTS[0];
      if (act.i !== lastAct) {
        lastAct = act.i;
        actLabel.textContent = 'ACTO ' + act.r + ' · ' + act.t.toUpperCase();
        actDesc.textContent = act.d;
        Array.from(actsGrid.children).forEach((el, idx) => el.classList.toggle('active', idx === act.i));
      }

      if (cinema) {
        let seg = 0;
        for (let i = 0; i < KEYFRAMES.length - 1; i++) if (timeSec >= KEYFRAMES[i].t && timeSec <= KEYFRAMES[i+1].t) { seg = i; break; }
        const k0 = KEYFRAMES[seg], k1 = KEYFRAMES[seg+1];
        const alpha = THREE.MathUtils.smoothstep(k1.t > k0.t ? (timeSec - k0.t)/(k1.t - k0.t) : 0, 0, 1);
        const u = (seg + alpha) / (KEYFRAMES.length - 1);
        posCurve.getPoint(u, tmpP); tgtCurve.getPoint(u, tmpG);
        camera.position.lerp(tmpP, 0.14); controls.target.lerp(tmpG, 0.14);
        camera.fov = THREE.MathUtils.lerp(camera.fov, THREE.MathUtils.lerp(k0.f, k1.f, alpha), 0.1);
        camera.updateProjectionMatrix();
      }
      controls.update();

      explodeCur = THREE.MathUtils.damp(explodeCur, act.exp, 3.6, dt);
      heartMat.uniforms.uTime.value = timeSec;
      heartMat.uniforms.uPulse.value = Math.sin(timeSec*2)*0.5+0.5 + (act.i===4?0.35:0);
      r1.rotation.y = timeSec*0.34; r2.rotation.x = -timeSec*0.18; r3.rotation.z = timeSec*0.08;
      shell.rotation.y = timeSec*0.055; audit.rotation.y = timeSec*0.075; orb2.rotation.z = timeSec*0.015; dust.rotation.y = timeSec*0.008;
      const po = explodeCur * 2.15;
      petals.forEach((p, idx) => { p.piv.position.copy(p.dir).multiplyScalar(po + (p.isGap?0.45*explodeCur+0.12:0)); p.piv.rotation.y = explodeCur*(idx%2===0?0.14:-0.14); });

      const doorOpen = act.i === 0 ? THREE.MathUtils.smoothstep(timeSec, 0.3, 5.2) : 1;
      gateL.position.x = -1.95 - doorOpen * 4.4;
      gateR.position.x = 1.95 + doorOpen * 4.4;

      const glyphTarget = act.i === 4 ? Math.max(0, Math.sin(((timeSec-42)/11)*Math.PI)*0.88) : 0;
      glyphMat.opacity = THREE.MathUtils.lerp(glyphMat.opacity, glyphTarget, 0.08);
      coreLight.intensity = 60 + Math.sin(timeSec*1.2)*6 + (act.i===1||act.i===4?26:0);

      if (audioOn && audioCtx && chordGain) {
        chordGain.gain.setTargetAtTime(act.i === 5 ? 0.24 : act.i === 4 ? 0.06 : 0, audioCtx.currentTime, 0.45);
      }

      const isFin = cinema && timeSec >= 53;
      finale.classList.toggle('visible', isFin);
      actBanner.style.opacity = isFin ? '0' : '1';
      scrubber.value = String(timeSec);
      const secInt = Math.floor(timeSec);
      readout.textContent = '00:' + (secInt < 10 ? '0' + secInt : secInt) + ' / 01:00';

      renderer.render(scene, camera);
    }
    tick();
  </script>
</body>
</html>
`;
}

export function downloadStandaloneHtmlArtifact(): string {
  const filename = 'katedral_vts_60s.html';
  const html = buildStandaloneKatedralHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return filename;
}
