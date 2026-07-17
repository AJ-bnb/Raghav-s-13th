/* ============================================================
   HAPPY 13TH BIRTHDAY — script.js
   Three.js 3D bg · GSAP + ScrollTrigger · Lenis · countdown
   ============================================================ */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const PALETTE = ['#f5f549', '#ff2fb9', '#2bff88', '#2f8bff', '#ff8a1e'];

  /* ============================================================
     PRELOADER
     ============================================================ */
  function runPreloader(done) {
    const el = document.getElementById('preloader');
    const pct = document.getElementById('loaderPercent');
    if (!el) { done(); return; }
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 18 + 6;
      if (p >= 100) { p = 100; clearInterval(iv); }
      if (pct) pct.textContent = Math.floor(p);
      if (p >= 100) {
        setTimeout(() => {
          el.classList.add('done');
          done();
        }, 250);
      }
    }, 140);
  }

  /* ============================================================
     CUSTOM CURSOR
     ============================================================ */
  function initCursor() {
    if (isTouch || prefersReduced) return;
    const dot = document.getElementById('cursorDot');
    const glow = document.getElementById('cursorGlow');
    if (!dot || !glow) return;
    document.body.classList.add('custom-cursor');

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let gx = mx, gy = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    }, { passive: true });

    (function loop() {
      gx += (mx - gx) * 0.15;
      gy += (my - gy) * 0.15;
      glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();

    // hover state on interactive elements
    document.querySelectorAll('a, button, [data-tilt]').forEach((el) => {
      el.addEventListener('mouseenter', () => glow.classList.add('hovering'));
      el.addEventListener('mouseleave', () => glow.classList.remove('hovering'));
    });
  }

  /* ============================================================
     FLOATING 2D DOODLES
     ============================================================ */
  function initDoodles() {
    if (prefersReduced) return;
    const layer = document.getElementById('decorLayer');
    if (!layer) return;
    const emojis = ['🎈', '✨', '🎉', '⭐', '🎵', '🎂', '🟡', '🟢', '🎊', '💫', '🔵', '🩷'];
    const count = window.innerWidth < 680 ? 14 : 26;

    for (let i = 0; i < count; i++) {
      const d = document.createElement('span');
      d.className = 'doodle';
      d.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const size = Math.random() * 1.8 + 1.1;
      const startX = Math.random() * 100;
      const startY = Math.random() * 100;
      const dur = Math.random() * 14 + 12;
      const delay = -Math.random() * dur;
      d.style.setProperty('--size', size + 'rem');
      d.style.setProperty('--op', (Math.random() * 0.4 + 0.35).toFixed(2));
      d.style.left = startX + 'vw';
      d.style.top = startY + 'vh';
      d.dataset.depth = (Math.random() * 0.9 + 0.15).toFixed(2);
      layer.appendChild(d);

      // gentle floating via GSAP
      if (window.gsap) {
        gsap.to(d, {
          y: (Math.random() * 120 + 60) * (Math.random() > 0.5 ? 1 : -1),
          x: (Math.random() * 80 + 30) * (Math.random() > 0.5 ? 1 : -1),
          rotation: Math.random() * 90 - 45,
          duration: dur,
          delay: delay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }
    }

    // parallax on mouse
    if (!isTouch) {
      window.addEventListener('mousemove', (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        layer.querySelectorAll('.doodle').forEach((d) => {
          const depth = parseFloat(d.dataset.depth);
          d.style.marginLeft = (nx * depth * 30) + 'px';
          d.style.marginTop = (ny * depth * 30) + 'px';
        });
      }, { passive: true });
    }
  }

  /* ============================================================
     THREE.JS BACKGROUND — glowing particles, rings, balloons
     ============================================================ */
  function initThree() {
    if (prefersReduced || typeof THREE === 'undefined') return;
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.z = 30;

    // ---- Lights ----
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const p1 = new THREE.PointLight(0xff2fb9, 1.6, 200); p1.position.set(-30, 20, 20); scene.add(p1);
    const p2 = new THREE.PointLight(0x2f8bff, 1.4, 200); p2.position.set(30, -20, 20); scene.add(p2);
    const p3 = new THREE.PointLight(0x2bff88, 1.0, 200); p3.position.set(0, 25, -10); scene.add(p3);

    const group = new THREE.Group();
    scene.add(group);

    // ---- Glowing particle field ----
    const PCOUNT = window.innerWidth < 680 ? 550 : 1100;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(PCOUNT * 3);
    const colors = new Float32Array(PCOUNT * 3);
    const col = new THREE.Color();
    for (let i = 0; i < PCOUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 90;
      col.set(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.7, vertexColors: true, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    const points = new THREE.Points(pGeo, pMat);
    group.add(points);

    // ---- Rotating neon rings (torus) ----
    const rings = [];
    const ringSpecs = [
      { r: 9,  t: 0.35, c: 0xff2fb9, pos: [-16, 8, -10] },
      { r: 6,  t: 0.3,  c: 0x2f8bff, pos: [18, -6, -8] },
      { r: 7.5,t: 0.28, c: 0x2bff88, pos: [10, 12, -14] },
      { r: 5,  t: 0.3,  c: 0xf5f549, pos: [-18, -10, -6] }
    ];
    ringSpecs.forEach((s) => {
      const geo = new THREE.TorusGeometry(s.r, s.t, 16, 80);
      const mat = new THREE.MeshStandardMaterial({
        color: s.c, emissive: s.c, emissiveIntensity: 1.4,
        metalness: 0.3, roughness: 0.4, transparent: true, opacity: 0.85
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.position.set(...s.pos);
      ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      ring.userData.spin = {
        x: (Math.random() - 0.5) * 0.008,
        y: (Math.random() - 0.5) * 0.008
      };
      group.add(ring);
      rings.push(ring);
    });

    // ---- Floating 3D "balloons" (glowing spheres) ----
    const balloons = [];
    const bColors = [0xff2fb9, 0x2f8bff, 0x2bff88, 0xf5f549, 0xff8a1e];
    const bCount = window.innerWidth < 680 ? 5 : 9;
    for (let i = 0; i < bCount; i++) {
      const c = bColors[i % bColors.length];
      const geo = new THREE.SphereGeometry(Math.random() * 1.2 + 1, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: c, emissive: c, emissiveIntensity: 0.55,
        metalness: 0.1, roughness: 0.25, transparent: true, opacity: 0.92
      });
      const b = new THREE.Mesh(geo, mat);
      b.position.set((Math.random() - 0.5) * 70, (Math.random() - 0.5) * 45, (Math.random() - 0.5) * 40 - 5);
      b.userData.speed = Math.random() * 0.006 + 0.003;
      b.userData.phase = Math.random() * Math.PI * 2;
      b.userData.baseX = b.position.x;
      group.add(b);
      balloons.push(b);
    }

    // ---- Interaction / parallax ----
    let tX = 0, tY = 0, cX = 0, cY = 0, scrollY = 0;
    if (!isTouch) {
      window.addEventListener('mousemove', (e) => {
        tX = (e.clientX / window.innerWidth - 0.5);
        tY = (e.clientY / window.innerHeight - 0.5);
      }, { passive: true });
    }
    window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

    const clock = new THREE.Clock();
    let visible = true;
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();

      // camera easing toward mouse
      cX += (tX - cX) * 0.04;
      cY += (tY - cY) * 0.04;
      camera.position.x = cX * 12;
      camera.position.y = -cY * 8 - scrollY * 0.002;
      camera.lookAt(0, 0, 0);

      // gentle global rotation
      group.rotation.y = t * 0.03 + cX * 0.3;
      group.rotation.x = cY * 0.15;

      points.rotation.y = t * 0.02;

      rings.forEach((r) => {
        r.rotation.x += r.userData.spin.x;
        r.rotation.y += r.userData.spin.y;
      });

      balloons.forEach((b) => {
        b.position.y += b.userData.speed;
        b.position.x = b.userData.baseX + Math.sin(t + b.userData.phase) * 2;
        if (b.position.y > 26) b.position.y = -26;
        b.rotation.y += 0.01;
      });

      // moving lights
      p1.position.x = Math.sin(t * 0.3) * 30;
      p2.position.y = Math.cos(t * 0.25) * 22;

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  /* ============================================================
     LENIS SMOOTH SCROLL
     ============================================================ */
  let lenis = null;
  function initLenis() {
    if (prefersReduced || typeof Lenis === 'undefined') return;
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
    }
  }

  function scrollTo(target) {
    const el = document.querySelector(target);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  /* ============================================================
     HERO INTRO + SCROLL REVEALS (GSAP)
     ============================================================ */
  function initGSAP() {
    if (typeof gsap === 'undefined') {
      // fallback: reveal everything
      document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible'));
      document.querySelectorAll('[data-hero]').forEach((e) => (e.style.opacity = 1));
      return;
    }
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    // ---- Hero intro timeline ----
    gsap.set('[data-word]', { yPercent: 120 });
    gsap.set('.hero-kicker', { y: 14 });
    gsap.set('.hero-sub', { y: 24 });
    gsap.set('#jumpIn', { y: 24, scale: 0.7 });

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero-kicker', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
      .to('[data-word]', { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, '-=0.4')
      .to('.hero-sub', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
      .to('#jumpIn', { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, '-=0.4')
      .to('.scroll-hint', { opacity: 1, duration: 0.8 }, '-=0.3');

    if (prefersReduced) return; // no scroll effects

    // ---- Section reveals ----
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.fromTo(el,
        { opacity: 0, y: 60, scale: 0.96 },
        {
          opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' }
        }
      );
    });

    // ---- Stagger detail cards ----
    ScrollTrigger.batch('.detail-card', {
      start: 'top 88%',
      onEnter: (batch) => gsap.fromTo(batch,
        { opacity: 0, y: 80, rotateX: -20 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.9, stagger: 0.15, ease: 'back.out(1.4)', overwrite: true })
    });

    // ---- Section titles subtle parallax ----
    gsap.utils.toArray('.section-title').forEach((title) => {
      gsap.to(title, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: title, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ============================================================
     3D TILT ON CARDS
     ============================================================ */
  function initTilt() {
    if (isTouch || prefersReduced) return;
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.style.transformStyle = 'preserve-3d';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(800px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateY(0)';
      });
    });
  }

  /* ============================================================
     MAGNETIC BUTTONS
     ============================================================ */
  function initMagnetic() {
    if (isTouch || prefersReduced || typeof gsap === 'undefined') return;
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const label = btn.querySelector('.btn-label');
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: x * 0.35, y: y * 0.45, duration: 0.4, ease: 'power3.out' });
        if (label) gsap.to(label, { x: x * 0.2, y: y * 0.25, duration: 0.4, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        if (label) gsap.to(label, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ============================================================
     COUNTDOWN TIMER (flip digits)
     ============================================================ */
  function initCountdown() {
    const target = new Date('2026-07-18T18:30:00+05:30').getTime();
    const els = {
      days: document.getElementById('cd-days'),
      hours: document.getElementById('cd-hours'),
      mins: document.getElementById('cd-mins'),
      secs: document.getElementById('cd-secs')
    };
    const doneEl = document.getElementById('countdownDone');
    const timerEl = document.getElementById('countdown-timer');
    const prev = { days: null, hours: null, mins: null, secs: null };

    function setDigit(el, key, value) {
      const str = String(value).padStart(2, '0');
      if (prev[key] === str) return;
      prev[key] = str;
      const span = el.querySelector('span');
      if (!span) return;
      span.textContent = str;
      if (!prefersReduced) {
        el.classList.remove('flipping');
        void el.offsetWidth; // reflow to restart animation
        el.classList.add('flipping');
      }
    }

    function tick() {
      const now = Date.now();
      let diff = target - now;
      if (diff <= 0) {
        setDigit(els.days, 'days', 0);
        setDigit(els.hours, 'hours', 0);
        setDigit(els.mins, 'mins', 0);
        setDigit(els.secs, 'secs', 0);
        if (doneEl) doneEl.hidden = false;
        if (timerEl) timerEl.style.opacity = '0.35';
        clearInterval(iv);
        return;
      }
      const d = Math.floor(diff / 86400000); diff -= d * 86400000;
      const h = Math.floor(diff / 3600000);  diff -= h * 3600000;
      const m = Math.floor(diff / 60000);     diff -= m * 60000;
      const s = Math.floor(diff / 1000);
      setDigit(els.days, 'days', d);
      setDigit(els.hours, 'hours', h);
      setDigit(els.mins, 'mins', m);
      setDigit(els.secs, 'secs', s);
    }
    tick();
    const iv = setInterval(tick, 1000);
  }

  /* ============================================================
     CONFETTI BURST (on Jump In)
     ============================================================ */
  function confettiBurst(x, y) {
    if (prefersReduced) return;
    const layer = document.getElementById('decorLayer');
    if (!layer || typeof gsap === 'undefined') return;
    const bits = ['🎉', '🎊', '✨', '⭐', '🎈', '💫'];
    for (let i = 0; i < 28; i++) {
      const c = document.createElement('span');
      c.className = 'doodle';
      c.textContent = bits[Math.floor(Math.random() * bits.length)];
      c.style.left = x + 'px';
      c.style.top = y + 'px';
      c.style.setProperty('--size', (Math.random() * 1.2 + 0.8) + 'rem');
      c.style.zIndex = 50;
      layer.appendChild(c);
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 260 + 80;
      gsap.to(c, {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist + 120,
        rotation: Math.random() * 720 - 360,
        opacity: 0,
        duration: Math.random() * 1 + 1.1,
        ease: 'power2.out',
        onComplete: () => c.remove()
      });
    }
  }

  /* ============================================================
     JUMP IN BUTTON
     ============================================================ */
  function initJumpIn() {
    const btn = document.getElementById('jumpIn');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      confettiBurst(e.clientX, e.clientY);
      scrollTo('#invite');
    });
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    initLenis();
    initThree();
    initDoodles();
    initCursor();
    initGSAP();
    initTilt();
    initMagnetic();
    initCountdown();
    initJumpIn();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  window.addEventListener('DOMContentLoaded', () => {
    runPreloader(boot);
  });
})();
