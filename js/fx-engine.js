/* ==========================================================================
   MASTER-SITE Lightweight FX & Performance Engine
   - Instant loader dismissal on DOMContentLoaded (no 4s wait!)
   - Desktop-only 3D Bento Tilt (zero overhead on mobile/tablet)
   - IntersectionObserver staggered 3D heading reveals
   - Desktop-only lightweight Three.js particle field (auto-paused when hidden)
   - Passive rAF scroll progress bar
   - Certificate category filter support
   ========================================================================== */

(function () {
  'use strict';

  const isMobileOrTablet =
    window.matchMedia('(max-width: 1024px)').matches ||
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth <= 1024;

  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dismiss Loader immediately when DOM is ready (never wait for external CDNs/images)
  function hideLoader() {
    const loader = document.getElementById('ftco-loader');
    if (loader) {
      loader.classList.remove('show');
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideLoader);
  } else {
    hideLoader();
  }
  // Absolute fallback
  setTimeout(hideLoader, 900);

  // 2. Smooth rAF Scroll Progress Bar (passive listener)
  const scrollProgress = document.getElementById('scrollProgress');
  if (scrollProgress) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = height > 0 ? Math.min(Math.max(winScroll / height, 0), 1) : 0;
            scrollProgress.style.transform = `scaleX(${scrolled})`;
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // 3. Desktop-Only 3D Perspective Bento Tilt (adapted from game-website-main BentoTilt)
  function initBentoTilt() {
    if (isMobileOrTablet || prefersReducedMotion) return;

    const cards = document.querySelectorAll('.bento-tilt');
    cards.forEach((card) => {
      let rafId = null;

      card.addEventListener(
        'mousemove',
        (e) => {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            const relY = (e.clientY - rect.top) / rect.height;

            const tiltX = (relY - 0.5) * -6;
            const tiltY = (relX - 0.5) * 6;

            card.style.setProperty('--mx', `${(relX * 100).toFixed(1)}%`);
            card.style.setProperty('--my', `${(relY * 100).toFixed(1)}%`);
            card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(0.99, 0.99, 0.99)`;
          });
        },
        { passive: true }
      );

      card.addEventListener('mouseleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = '';
      });
    });
  }

  // 4. Staggered 3D Heading Reveal (adapted from game-website-main AnimatedTitle)
  function initAnimatedTitles() {
    const titles = document.querySelectorAll('.fx-reveal-title');
    if (!titles.length) return;

    titles.forEach((title) => {
      if (title.dataset.fxSplit) return;
      title.dataset.fxSplit = '1';
      const text = title.textContent.trim();
      if (!text) return;

      const words = text.split(/\s+/);
      title.innerHTML = words
        .map(
          (w, i) =>
            `<span class="fx-word" style="transition-delay:${Math.min(i * 45, 360)}ms">${w}</span>`
        )
        .join(' ');
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      titles.forEach((t) => t.classList.add('fx-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fx-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -30px 0px' }
    );

    titles.forEach((t) => observer.observe(t));
  }

  // 5. Clip-Path Frame Reveal on scroll
  function initClipReveals() {
    const frames = document.querySelectorAll('.clip-reveal-frame');
    if (!frames.length || isMobileOrTablet || !('IntersectionObserver' in window)) {
      frames.forEach((f) => f.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    frames.forEach((f) => observer.observe(f));
  }

  // 6. Desktop-Only Optimized Dual Mouse-Tracking Cursor (outer ring + inner dot)
  function initCursor() {
    if (isMobileOrTablet || prefersReducedMotion) return;
    const cursor = document.getElementById('cursor');
    const cursorDot = document.getElementById('cursorDot');
    if (!cursor || !cursorDot) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;
    let rafRunning = false;
    let visible = false;

    const hoverSelector = 'a, button, .bento-tilt, .new-project-card, .skills-cat-pill, .cert-pro-card, .cert-filter-btn, input, textarea, [role="button"]';

    function setVisibility(show) {
      if (visible === show) return;
      visible = show;
      cursor.classList.toggle('is-visible', show);
      cursorDot.classList.toggle('is-visible', show);
    }

    function animateCursor() {
      const dx = mouseX - cursorX;
      const dy = mouseY - cursorY;
      cursorX += dx * 0.16;
      cursorY += dy * 0.16;

      cursor.style.transform = `translate3d(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px, 0)`;

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        requestAnimationFrame(animateCursor);
      } else {
        cursorX = mouseX;
        cursorY = mouseY;
        cursor.style.transform = `translate3d(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px, 0)`;
        rafRunning = false;
      }
    }

    document.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!visible) {
          cursorX = mouseX;
          cursorY = mouseY;
          cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
          setVisibility(true);
        }
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        if (!rafRunning) {
          rafRunning = true;
          requestAnimationFrame(animateCursor);
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => setVisibility(false));
    document.addEventListener('mouseenter', () => setVisibility(true));
    document.addEventListener('mousedown', () => cursor.classList.add('is-pressed'));
    document.addEventListener('mouseup', () => cursor.classList.remove('is-pressed'));

    document.addEventListener('mouseover', (e) => {
      if (e.target && e.target.closest && e.target.closest(hoverSelector)) {
        cursor.classList.add('hover');
        cursorDot.classList.add('hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target && e.target.closest && e.target.closest(hoverSelector)) {
        cursor.classList.remove('hover');
        cursorDot.classList.remove('hover');
      }
    });
  }

  // 7. Desktop-Only Lazy-Loaded Three.js Golden Particle Field
  function initThreeParticles() {
    if (isMobileOrTablet || prefersReducedMotion) return;
    const container = document.getElementById('canvas-container');
    if (!container) return;

    function boot() {
      if (typeof THREE === 'undefined') return;
      try {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          60,
          window.innerWidth / window.innerHeight,
          0.1,
          1000
        );
        camera.position.z = 420;

        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        container.appendChild(renderer.domElement);

        const particleCount = 460;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount * 3; i += 3) {
          positions[i] = (Math.random() - 0.5) * 1100;
          positions[i + 1] = (Math.random() - 0.5) * 1100;
          positions[i + 2] = (Math.random() - 0.5) * 900;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
          color: 0xffd700,
          size: 2.2,
          transparent: true,
          opacity: 0.36,
          blending: THREE.AdditiveBlending,
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        let targetX = 0, targetY = 0;
        document.addEventListener(
          'mousemove',
          (e) => {
            targetX = (e.clientX - window.innerWidth / 2) * 0.035;
            targetY = (e.clientY - window.innerHeight / 2) * 0.035;
          },
          { passive: true }
        );

        let running = true;
        document.addEventListener('visibilitychange', () => {
          running = !document.hidden;
          if (running) animate();
        });

        function animate() {
          if (!running) return;
          requestAnimationFrame(animate);
          points.rotation.y += 0.00055;
          points.rotation.x += 0.00028;
          camera.position.x += (targetX - camera.position.x) * 0.04;
          camera.position.y += (-targetY - camera.position.y) * 0.04;
          camera.lookAt(scene.position);
          renderer.render(scene, camera);
        }
        animate();

        let resizeTimer;
        window.addEventListener(
          'resize',
          () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
              camera.aspect = window.innerWidth / window.innerHeight;
              camera.updateProjectionMatrix();
              renderer.setSize(window.innerWidth, window.innerHeight);
            }, 150);
          },
          { passive: true }
        );
      } catch (e) {
        // Gracefully skip if WebGL unavailable
      }
    }

    // Load Three.js lazily AFTER first paint so it never blocks initial load
    const loadThree = () => {
      if (typeof THREE !== 'undefined') {
        boot();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      script.async = true;
      script.onload = boot;
      document.body.appendChild(script);
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadThree, { timeout: 1500 });
    } else {
      setTimeout(loadThree, 400);
    }
  }

  // 8. Certificate Category Filters
  function initCertFilters() {
    const btns = document.querySelectorAll('.cert-filter-btn');
    const cards = document.querySelectorAll('.cert-pro-card[data-category]');
    if (!btns.length || !cards.length) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        cards.forEach((card) => {
          const cats = (card.dataset.category || '').split(' ');
          if (filter === 'all' || cats.includes(filter)) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBentoTilt();
    initAnimatedTitles();
    initClipReveals();
    initCursor();
    initThreeParticles();
    initCertFilters();
  });
})();
