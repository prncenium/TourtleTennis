import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function TennisCourt3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    /* ══════════════════════════════════════════════════
       RENDERER + SCENE + CAMERA
    ══════════════════════════════════════════════════ */
    const W = mount.clientWidth  || 500;
    const H = mount.clientHeight || 380;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 200);
    camera.position.set(0, 11, 20);
    camera.lookAt(0, 0, 0);

    /* ══════════════════════════════════════════════════
       LIGHTS
    ══════════════════════════════════════════════════ */
    // Soft ambient base
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    // Main sun (warm white, casts shadows)
    const sun = new THREE.DirectionalLight(0xfff5e0, 1.15);
    sun.position.set(8, 18, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16;
    sc.near = 0.5; sc.far = 60;
    scene.add(sun);

    // Pink/magenta rim accent — matches glassmorphism theme
    const pinkLight = new THREE.PointLight(0xDB2777, 0.5, 50);
    pinkLight.position.set(-12, 6, -10);
    scene.add(pinkLight);

    // Cool fill from front-left
    const fill = new THREE.DirectionalLight(0xccddff, 0.28);
    fill.position.set(-6, 4, 8);
    scene.add(fill);

    /* ══════════════════════════════════════════════════
       COURT GROUP (everything rotates together)
    ══════════════════════════════════════════════════ */
    const group = new THREE.Group();
    scene.add(group);

    /* ─ Court dimensions scaled to scene units ─
       Scale: 0.55 (1 real metre ≈ 0.55 scene units)        */
    const SC  = 0.55;
    const hL  = 11.885 * SC;  // half court length (along Z)
    const hWd = 5.485  * SC;  // half doubles width (along X)
    const hWs = 4.115  * SC;  // half singles width
    const svc = 4.11   * SC;  // service line distance from net

    /* ─ Reusable materials ─ */
    const greenDark  = new THREE.MeshPhongMaterial({ color: 0x1B5E20, shininess: 18, specular: 0x33691E });
    const greenMid   = new THREE.MeshPhongMaterial({ color: 0x2E7D32, shininess: 22, specular: 0x388E3C });
    const greenLight = new THREE.MeshPhongMaterial({ color: 0x388E3C, shininess: 26, specular: 0x43A047 });
    const whiteMat   = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const silverMat  = new THREE.MeshPhongMaterial({ color: 0xBDBDBD, shininess: 120, specular: 0xffffff });

    /* ─ Helper: add a white court line ─ */
    const LH = 0.022;  // line height (thin slab)
    const LT = 0.028;  // line thickness
    const LY = 0.085;  // elevation above surface

    function addLine(sx, sz, px, pz) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, LH, sz), whiteMat);
      m.position.set(px, LY, pz);
      group.add(m);
    }

    /* ══════════════════════════════════════════════════
       COURT SURFACE  (3 layers: out → doubles → singles)
    ══════════════════════════════════════════════════ */

    // Outer surround (darker green — outside the court lines)
    const surround = new THREE.Mesh(
      new THREE.BoxGeometry(hWd * 2 + 1.2, 0.14, hL * 2 + 1.2),
      greenDark
    );
    surround.receiveShadow = true;
    group.add(surround);

    // Doubles court area
    const courtMain = new THREE.Mesh(
      new THREE.BoxGeometry(hWd * 2, 0.16, hL * 2),
      greenMid
    );
    courtMain.position.y = 0.01;
    courtMain.receiveShadow = true;
    group.add(courtMain);

    // Singles court area (slightly lighter — distinguishable zones)
    const courtInner = new THREE.Mesh(
      new THREE.BoxGeometry(hWs * 2, 0.18, hL * 2),
      greenLight
    );
    courtInner.position.y = 0.02;
    group.add(courtInner);

    /* ══════════════════════════════════════════════════
       COURT LINES  (all pure white)
    ══════════════════════════════════════════════════ */

    // Baselines (full doubles width)
    addLine(hWd * 2, LT, 0,  hL);
    addLine(hWd * 2, LT, 0, -hL);

    // Doubles sidelines (full court length)
    addLine(LT, hL * 2,  hWd, 0);
    addLine(LT, hL * 2, -hWd, 0);

    // Singles sidelines
    addLine(LT, hL * 2,  hWs, 0);
    addLine(LT, hL * 2, -hWs, 0);

    // Service lines (singles width, each side of net)
    addLine(hWs * 2, LT, 0,  svc);
    addLine(hWs * 2, LT, 0, -svc);

    // Centre service lines (from net → each service line)
    addLine(LT, svc, 0,  svc / 2);
    addLine(LT, svc, 0, -svc / 2);

    // Centre marks at baselines
    const CM = 0.14;
    addLine(LT, CM, 0,  hL - CM / 2);
    addLine(LT, CM, 0, -hL + CM / 2);

    /* ══════════════════════════════════════════════════
       NET
    ══════════════════════════════════════════════════ */
    const netH  = 1.0;   // net height in scene units
    const netHH = netH / 2;
    const netY  = netHH + 0.09;

    // Net wire mesh (wireframe plane — looks like a real net)
    const netGeo = new THREE.PlaneGeometry(hWd * 2, netH, 32, 10);
    const netMat = new THREE.MeshBasicMaterial({
      color:       0xeeeeee,
      wireframe:   true,
      opacity:     0.78,
      transparent: true,
    });
    const netMesh = new THREE.Mesh(netGeo, netMat);
    netMesh.position.set(0, netY, 0);
    group.add(netMesh);

    // Net top tape (solid white band)
    const tape = new THREE.Mesh(
      new THREE.BoxGeometry(hWd * 2, 0.055, LT * 2),
      whiteMat
    );
    tape.position.set(0, netH + 0.09, 0);
    group.add(tape);

    // Subtle shadow cast by net onto court
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1A4A1F, opacity: 0.35, transparent: true,
    });
    const netShadow = new THREE.Mesh(
      new THREE.BoxGeometry(hWd * 2, 0.001, 0.28),
      shadowMat
    );
    netShadow.position.set(0, 0.09, 0);
    group.add(netShadow);

    /* ══════════════════════════════════════════════════
       NET POSTS  (cylinders at each doubles sideline)
    ══════════════════════════════════════════════════ */
    const postGeo = new THREE.CylinderGeometry(0.048, 0.048, netH + 0.09, 12);
    [-hWd, hWd].forEach(x => {
      const post = new THREE.Mesh(postGeo, silverMat);
      post.position.set(x, netY, 0);
      post.castShadow = true;
      group.add(post);
    });

    /* Post base plates */
    const baseGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.05, 12);
    [-hWd, hWd].forEach(x => {
      const base = new THREE.Mesh(baseGeo, silverMat);
      base.position.set(x, 0.025, 0);
      group.add(base);
    });

    /* ══════════════════════════════════════════════════
       TENNIS BALL  (bounces for life)
    ══════════════════════════════════════════════════ */
    const ballMat = new THREE.MeshPhongMaterial({
      color:     0xCDDC39,
      shininess: 70,
      specular:  new THREE.Color(0xF9A825),
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 18), ballMat);
    ball.castShadow = true;
    ball.position.set(-hWs * 0.55, 0.35, hL * 0.3);
    group.add(ball);

    // Ball shadow
    const ballShadowGeo = new THREE.CircleGeometry(0.2, 16);
    const ballShadowMat = new THREE.MeshBasicMaterial({
      color: 0x1A4A1F, opacity: 0.3, transparent: true,
    });
    const ballShadow = new THREE.Mesh(ballShadowGeo, ballShadowMat);
    ballShadow.rotation.x = -Math.PI / 2;
    ballShadow.position.set(-hWs * 0.55, 0.09, hL * 0.3);
    group.add(ballShadow);

    /* ══════════════════════════════════════════════════
       GROUND SHADOW PLANE  (receives soft shadows)
    ══════════════════════════════════════════════════ */
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.085;
    ground.receiveShadow = true;
    scene.add(ground);

    /* ══════════════════════════════════════════════════
       MOUSE → CURSOR-DRIVEN ROTATION
    ══════════════════════════════════════════════════ */
    let rotY  = 0;
    let rotX  = -0.38;
    let tRotY = 0;
    let tRotX = -0.38;
    let hasMoused = false;

    const onMouseMove = (e) => {
      hasMoused = true;
      const nx = (e.clientX / window.innerWidth  - 0.5) * 2; // -1 → 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2; // -1 → 1
      tRotY =  nx *  0.42;          // left-right pan
      tRotX = -0.38 + ny * 0.16;    // up-down tilt (clamped feel)
    };
    window.addEventListener('mousemove', onMouseMove);

    // Touch support for mobile
    const onTouchMove = (e) => {
      if (!e.touches.length) return;
      const t = e.touches[0];
      hasMoused = true;
      tRotY = ((t.clientX / window.innerWidth)  - 0.5) * 2 * 0.42;
      tRotX = -0.38 + ((t.clientY / window.innerHeight) - 0.5) * 2 * 0.16;
    };
    mount.addEventListener('touchmove', onTouchMove, { passive: true });

    /* ══════════════════════════════════════════════════
       RESIZE  (keep canvas crisp)
    ══════════════════════════════════════════════════ */
    const onResize = () => {
      const w = mount.clientWidth  || W;
      const h = mount.clientHeight || H;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    /* ══════════════════════════════════════════════════
       ANIMATION LOOP
    ══════════════════════════════════════════════════ */
    let t = 0;
    let animId;

    // Slow auto-rotate when no mouse input (gives life to the idle state)
    const AUTO_AMP   = 0.20;
    const AUTO_SPEED = 0.18;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.016;

      // Auto-drift until first mouse interaction
      if (!hasMoused) {
        tRotY = Math.sin(t * AUTO_SPEED) * AUTO_AMP;
        tRotX = -0.38 + Math.sin(t * AUTO_SPEED * 0.7) * 0.04;
      }

      // Smooth spring interpolation (lerp factor 0.055)
      rotY += (tRotY - rotY) * 0.055;
      rotX += (tRotX - rotX) * 0.055;
      group.rotation.y = rotY;
      group.rotation.x = rotX;

      // Ball bounce (sinusoidal height)
      const bounce = Math.abs(Math.sin(t * 2.2));
      ball.position.y = 0.35 + bounce * 0.55;
      // Ball shadow shrinks as ball rises
      ballShadow.scale.setScalar(0.35 + (1 - bounce) * 0.65);
      ballShadow.material.opacity = 0.08 + (1 - bounce) * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    /* ══════════════════════════════════════════════════
       CLEANUP
    ══════════════════════════════════════════════════ */
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      mount.removeEventListener('touchmove', onTouchMove);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 'inherit',
        overflow: 'hidden',
        cursor: 'grab',
      }}
    />
  );
}
