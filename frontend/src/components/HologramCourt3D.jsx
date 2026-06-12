import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* ─── Court colours ─────────────────────────────────────
   Realistic hard-court greens + crisp white markings
──────────────────────────────────────────────────────── */
const C_SURROUND = 0x1B5226;
const C_MAIN     = 0x236B2E;
const C_INNER    = 0x2E7D34;
const C_LINE     = 0xF8FFF8;
const C_NET_MESH = 0xC8D8C8;
const C_TAPE     = 0xFFFFFF;
const C_POST     = 0xD0D8D0;

export default function HologramCourt3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const W = mount.clientWidth  || 700;
    const H = mount.clientHeight || 480;

    /* ── Renderer (alpha true → CSS gradient bg shows) ── */
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled  = true;
    renderer.shadowMap.type     = THREE.PCFSoftShadowMap;
    renderer.toneMapping        = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace   = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    /* ── Scene ── */
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x07090D, 22, 50);

    /* ── Camera ── */
    const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 200);
    camera.position.set(2.5, 7.5, 15);
    camera.lookAt(0, 0.5, 0);

    /* ─────────────────────────────────────────────────────
       STADIUM LIGHTING
    ───────────────────────────────────────────────────── */
    scene.add(new THREE.AmbientLight(0x90B890, 0.55));

    const mainLight = new THREE.DirectionalLight(0xFFFCF0, 2.4);
    mainLight.position.set(7, 18, 8);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.near   =  0.5;
    mainLight.shadow.camera.far    = 60;
    mainLight.shadow.camera.left   = -16;
    mainLight.shadow.camera.right  =  16;
    mainLight.shadow.camera.top    =  16;
    mainLight.shadow.camera.bottom = -16;
    mainLight.shadow.bias = -0.001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xDDE8FF, 1.5);
    fillLight.position.set(-8, 14, -6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xFFE8C8, 0.7);
    rimLight.position.set(0, 4, -20);
    scene.add(rimLight);

    const bounceLight = new THREE.PointLight(0x3A7D3A, 1.0, 18);
    bounceLight.position.set(0, -0.5, 0);
    scene.add(bounceLight);

    /* ─────────────────────────────────────────────────────
       COURT GROUP + DIMENSIONS
    ───────────────────────────────────────────────────── */
    const group = new THREE.Group();
    scene.add(group);

    const SC  = 0.55;
    const hL  = 11.885 * SC;
    const hWd = 5.485  * SC;
    const hWs = 4.115  * SC;
    const svc = 4.11   * SC;

    /* ── PBR Materials ── */
    const matSurround = new THREE.MeshStandardMaterial({ color: C_SURROUND, roughness: 0.90, metalness: 0.00 });
    const matMain     = new THREE.MeshStandardMaterial({ color: C_MAIN,     roughness: 0.84, metalness: 0.02 });
    const matInner    = new THREE.MeshStandardMaterial({ color: C_INNER,    roughness: 0.80, metalness: 0.02 });
    const matLine     = new THREE.MeshBasicMaterial({ color: C_LINE });
    const matNetMesh  = new THREE.MeshBasicMaterial({ color: C_NET_MESH, wireframe: true, transparent: true, opacity: 0.70 });
    const matTape     = new THREE.MeshStandardMaterial({ color: C_TAPE, roughness: 0.4 });
    const matPost     = new THREE.MeshStandardMaterial({ color: C_POST, roughness: 0.35, metalness: 0.45 });

    /* ── Court Slabs ── */
    const slab = (w, h, d, mat, y = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y   = y;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };

    slab(hWd*2 + 1.4, 0.14, hL*2 + 1.4, matSurround, 0);
    slab(hWd*2,       0.16, hL*2,        matMain,     0.01);
    slab(hWs*2,       0.17, hL*2,        matInner,    0.02);

    /* ── White Court Lines ── */
    const LH = 0.015;
    const LT = 0.034;
    const LY = 0.10;

    const addLine = (w, d, px, pz) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, LH, d), matLine);
      m.position.set(px, LY, pz);
      group.add(m);
    };

    addLine(hWd*2, LT,  0,  hL);
    addLine(hWd*2, LT,  0, -hL);
    addLine(LT, hL*2,   hWd, 0);
    addLine(LT, hL*2,  -hWd, 0);
    addLine(LT, hL*2,   hWs, 0);
    addLine(LT, hL*2,  -hWs, 0);
    addLine(hWs*2, LT,  0,  svc);
    addLine(hWs*2, LT,  0, -svc);
    addLine(LT, svc,    0,  svc/2);
    addLine(LT, svc,    0, -svc/2);
    const CM = 0.14;
    addLine(LT, CM, 0,  hL - CM/2);
    addLine(LT, CM, 0, -hL + CM/2);

    /* ── Net ── */
    const netH = 1.0;
    const netY = netH / 2 + 0.09;

    const netPlane = new THREE.Mesh(new THREE.PlaneGeometry(hWd*2, netH, 22, 8), matNetMesh);
    netPlane.position.set(0, netY, 0);
    group.add(netPlane);

    const tapeMesh = new THREE.Mesh(new THREE.BoxGeometry(hWd*2, 0.04, 0.04), matTape);
    tapeMesh.position.set(0, netH + 0.09, 0);
    tapeMesh.castShadow = true;
    group.add(tapeMesh);

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, netH, 0.04), matTape);
    strap.position.set(0, netY, 0);
    group.add(strap);

    const postGeo = new THREE.CylinderGeometry(0.055, 0.055, netH + 0.12, 12);
    [-hWd, hWd].forEach(x => {
      const p = new THREE.Mesh(postGeo, matPost);
      p.position.set(x, netY, 0);
      p.castShadow = true;
      group.add(p);
    });

    /* ── Dark stadium floor beyond court ── */
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0C1510, roughness: 0.96, metalness: 0.0 });
    const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), floorMat);
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.y = -0.15;
    floorPlane.receiveShadow = true;
    scene.add(floorPlane);

    /* ── Tennis Ball ── */
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xCDDC39, roughness: 0.65, metalness: 0.0,
      emissive: new THREE.Color(0x1A1A00), emissiveIntensity: 0.35,
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), ballMat);
    ball.castShadow = true;
    group.add(ball);

    /* Ball shadow disc */
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000, transparent: true, opacity: 0.30, depthWrite: false,
    });
    const ballShadow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), shadowMat);
    ballShadow.rotation.x = -Math.PI / 2;
    ballShadow.position.y = 0.09;
    group.add(ballShadow);

    /* ─────────────────────────────────────────────────────
       MOUSE / TOUCH
    ───────────────────────────────────────────────────── */
    let rotY = 0.18, rotX = -0.28;
    let tRotY = 0.18, tRotX = -0.28;
    let hasMoused = false;

    const onMouse = e => {
      hasMoused = true;
      tRotY =  (e.clientX / window.innerWidth  - 0.5) * 2 * 0.50;
      tRotX = -0.28 + (e.clientY / window.innerHeight - 0.5) * 2 * 0.18;
    };
    window.addEventListener('mousemove', onMouse);

    const onTouch = e => {
      if (!e.touches.length) return;
      hasMoused = true;
      tRotY = ((e.touches[0].clientX / window.innerWidth)  - 0.5) * 2 * 0.50;
      tRotX = -0.28 + ((e.touches[0].clientY / window.innerHeight) - 0.5) * 2 * 0.18;
    };
    mount.addEventListener('touchmove', onTouch, { passive: true });

    const onResize = () => {
      const w = mount.clientWidth || W;
      const h = mount.clientHeight || H;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    /* ─────────────────────────────────────────────────────
       ANIMATION LOOP
    ───────────────────────────────────────────────────── */
    let t = 0, animId;
    const SHOT_DUR = 2.6;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.016;

      /* Auto-drift when idle */
      if (!hasMoused) {
        tRotY = Math.sin(t * 0.16) * 0.28;
        tRotX = -0.28 + Math.sin(t * 0.10) * 0.04;
      }

      /* Spring lerp */
      rotY += (tRotY - rotY) * 0.055;
      rotX += (tRotX - rotX) * 0.055;
      group.rotation.y = rotY;
      group.rotation.x = rotX;

      /* Ball — parabolic rally arc */
      const phase = (t % SHOT_DUR) / SHOT_DUR;
      const ballZ = ((phase * 2) - 1) * hL * 0.88;
      const arcH  = 2.4 * Math.sin(phase * Math.PI);
      const ballY = Math.max(0.22, arcH + 0.22);
      const ballX = Math.sin(phase * Math.PI * 1.8) * hWs * 0.18;

      ball.position.set(ballX, ballY, ballZ);
      ball.rotation.x += 0.18;
      ball.rotation.z += 0.08;

      /* Shadow */
      const ss = Math.max(0.20, 1.1 - ballY * 0.30);
      ballShadow.position.set(ballX, 0.09, ballZ);
      ballShadow.scale.set(ss, 1, ss);
      shadowMat.opacity = 0.32 * ss;

      /* Subtle camera breathe */
      camera.position.y = 7.5 + Math.sin(t * 0.28) * 0.07;

      /* Bounce light follows ball */
      bounceLight.intensity = 0.6 + (1 - Math.min(1, ballY / 2.6)) * 0.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('resize', onResize);
      mount.removeEventListener('touchmove', onTouch);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit',
        overflow: 'hidden', cursor: 'grab',
        background: 'linear-gradient(180deg,#05080D 0%,#080D12 55%,#060A0E 100%)',
      }}
    />
  );
}
