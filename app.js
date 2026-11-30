/* ==========================================================================
   Subhashana Gamage — Portfolio Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initNavbar();
  initHeroScrollSequence();
  initOrbitalHub();
  initProjectFilters();
  initAutoPlayReels();
  initLightbox();
  initContactForm();
});

/* --------------------------------------------------------------------------
   0. Dark / Light Theme Toggle
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const updateLabel = (theme) => {
    btn.setAttribute(
      'aria-label',
      theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
    );
  };

  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  updateLabel(current);

  btn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
    updateLabel(next);
  });
}

/* --------------------------------------------------------------------------
   1. Navigation Bar & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  const onScroll = () => {
    if (window.scrollY > 30) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }

    // Active section highlight
    let current = '';
    const sections = document.querySelectorAll('section[id], footer[id]');
    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      if (window.scrollY >= top) {
        current = sec.getAttribute('id') || '';
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* --------------------------------------------------------------------------
   2. Scroll-Animated Hero Image Sequence (/frames/frame_0001.jpg .. 0060.jpg)
   -------------------------------------------------------------------------- */
function initHeroScrollSequence() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();
  img.src = 'frames/frame_0001.jpg';

  function drawCover() {
    if (!img.complete || img.naturalWidth === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const nw = img.naturalWidth * scale;
    const nh = img.naturalHeight * scale;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - nw) * 0.5, (ch - nh) * 0.5, nw, nh);
  }

  img.onload = drawCover;
  window.addEventListener('resize', drawCover);
}

/* --------------------------------------------------------------------------
   3. Project Category Filter Tabs
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.project-showcase-card');
  if (!tabs.length || !cards.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      const category = tab.dataset.filter;
      cards.forEach((card) => {
        const cardCat = card.dataset.category;
        if (category === 'all' || cardCat === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   4. Auto-Playing Looping Screenshot Reels + Manual Prev/Next Arrows
   -------------------------------------------------------------------------- */
function initAutoPlayReels() {
  const reels = document.querySelectorAll('[data-reel]');
  reels.forEach((reel) => {
    const slides = reel.querySelectorAll('.reel-slide');
    const dotsWrap = reel.querySelector('.reel-controls');
    if (slides.length <= 1) return;

    let idx = 0;
    let paused = false;
    const hideControls = reel.hasAttribute('data-no-controls');
    const isManual = reel.hasAttribute('data-manual');

    if (!hideControls) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'reel-arrow prev';
      prevBtn.setAttribute('aria-label', 'Previous screenshot');
      prevBtn.innerHTML = '&#8249;';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'reel-arrow next';
      nextBtn.setAttribute('aria-label', 'Next screenshot');
      nextBtn.innerHTML = '&#8250;';

      reel.appendChild(prevBtn);
      reel.appendChild(nextBtn);

      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        slides.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.className = `reel-dot${i === 0 ? ' active' : ''}`;
          dot.setAttribute('aria-label', `View screen ${i + 1}`);
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            showSlide(i);
          });
          dotsWrap.appendChild(dot);
        });
      }

      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(idx - 1);
      });
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(idx + 1);
      });
    }

    function showSlide(nextIdx) {
      slides[idx].classList.remove('active');
      if (dotsWrap?.children[idx]) dotsWrap.children[idx].classList.remove('active');
      idx = (nextIdx + slides.length) % slides.length;
      slides[idx].classList.add('active');
      if (dotsWrap?.children[idx]) dotsWrap.children[idx].classList.add('active');
    }

    if (!isManual) {
      reel.addEventListener('mouseenter', () => { paused = true; });
      reel.addEventListener('mouseleave', () => { paused = false; });

      setInterval(() => {
        if (!paused) {
          showSlide(idx + 1);
        }
      }, 3400);
    }
  });
}

/* --------------------------------------------------------------------------
   5. In-Page Image Lightbox Modal with Prev/Next Gallery Navigation
   -------------------------------------------------------------------------- */
function initLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const modalImg = document.getElementById('lightbox-img');
  const modalCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  if (!modal || !modalImg) return;

  const galleries = {
    unitflow: [
      ['Projects/1.UnitFlow/1.png', 'Unitflow — Islandwide District Map'],
      ['Projects/1.UnitFlow/2.png', 'Unitflow — Dispatch Verification'],
      ['Projects/1.UnitFlow/3.png', 'Unitflow — District Analytics'],
      ['Projects/1.UnitFlow/4.png', 'Unitflow — Sales Rep Mobile View'],
      ['Projects/1.UnitFlow/5.png', 'Unitflow — Inventory Risk Monitoring'],
      ['Projects/1.UnitFlow/6.png', 'Unitflow — Field Visit Log'],
      ['Projects/1.UnitFlow/7.png', 'Unitflow — Admin Console'],
      ['Projects/1.UnitFlow/8.png', 'Unitflow — Stock Velocity'],
      ['Projects/1.UnitFlow/9.png', 'Unitflow — Public Overview']
    ],
    sagt: [
      ['Projects/2.SAGT External Repair Item Tracker/Dashboard.jpg', 'SAGT Repair Tracker — Main Dashboard'],
      ['Projects/2.SAGT External Repair Item Tracker/Dashboard 2.jpg', 'SAGT Repair Tracker — Analytics View'],
      ['Projects/2.SAGT External Repair Item Tracker/MasterSheet Page.jpg', 'SAGT Repair Tracker — MasterSheet'],
      ['Projects/2.SAGT External Repair Item Tracker/Procurement Process.jpg', 'SAGT Repair Tracker — Procurement Workflow'],
      ['Projects/2.SAGT External Repair Item Tracker/Repair Item Dispatch page.jpg', 'SAGT Repair Tracker — Dispatch Page']
    ],
    cleany: [
      ['Projects/Cleany AI/Screenshot 2026-11-30 094632.png', 'Cleany AI — Dataset Health Overview'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094646.png', 'Cleany AI — SOP-Style Data Audit'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094657.png', 'Cleany AI — Missing Values & Outlier Review'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094713.png', 'Cleany AI — Plain-English AI Commands'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094725.png', 'Cleany AI — Step Verification'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094751.png', 'Cleany AI — Formatting & Standardization'],
      ['Projects/Cleany AI/Screenshot 2026-11-30 094819.png', 'Cleany AI — Analysis-Ready Export']
    ],
    oracle: [
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Capex Open PO.jpg', 'Oracle OTBI — CapEx Open PO'],
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Capex Pending POR.jpg', 'Oracle OTBI — CapEx Pending POR'],
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Canteen Open PO.jpg', 'Oracle OTBI — Canteen Open PO'],
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Screenshot 2026-09-15 152904.png', 'Oracle Fusion — CapEx & Finance Analytics View 1'],
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Screenshot 2026-09-15 153335.png', 'Oracle Fusion — CapEx & Finance Analytics View 2'],
      ['Projects/3.Procurement Analytics Purchase Requisition & Order Monitoring via Oracle OTBI/Screenshot 2026-09-15 153842.png', 'Oracle Fusion — CapEx & Finance Analytics View 3']
    ],
    sql: [
      ['Projects/5.End-to-End Data Warehousing Integrating ERP & CRM Data in SQL/Data Architecture.png', 'SQL Server — Medallion Data Architecture'],
      ['Projects/5.End-to-End Data Warehousing Integrating ERP & CRM Data in SQL/Intergration Model.png', 'SQL Server — ERP & CRM Integration Model'],
      ['Projects/5.End-to-End Data Warehousing Integrating ERP & CRM Data in SQL/Sales Data Mart(Star Schema).png', 'SQL Server — Sales Data Mart (Star Schema)']
    ],
    balangoda: [
      ['Projects/4.Climate Change, Farming Practices & Livelihood Conditions of Rural Farmers(Balangoda Region)/1.jpg', 'Balangoda Study — Overview'],
      ['Projects/4.Climate Change, Farming Practices & Livelihood Conditions of Rural Farmers(Balangoda Region)/2.jpg', 'Balangoda Study — Climate Impacts'],
      ['Projects/4.Climate Change, Farming Practices & Livelihood Conditions of Rural Farmers(Balangoda Region)/3.jpg', 'Balangoda Study — Farming Practices'],
      ['Projects/4.Climate Change, Farming Practices & Livelihood Conditions of Rural Farmers(Balangoda Region)/4.jpg', 'Balangoda Study — Livelihood Conditions']
    ],
    pizza: [
      ['Projects/7.Pizza Delivery Performance  &  Delay Analysis Dashboard/1.jpg', 'Pizza Delivery — Executive Overview'],
      ['Projects/7.Pizza Delivery Performance  &  Delay Analysis Dashboard/2.jpg', 'Pizza Delivery — Delay Drivers'],
      ['Projects/7.Pizza Delivery Performance  &  Delay Analysis Dashboard/3.jpg', 'Pizza Delivery — Peak Hour & Route Analysis'],
      ['Projects/7.Pizza Delivery Performance  &  Delay Analysis Dashboard/4.jpg', 'Pizza Delivery — Field Parameter KPIs'],
      ['Projects/7.Pizza Delivery Performance  &  Delay Analysis Dashboard/5.jpg', 'Pizza Delivery — Operational Efficiency']
    ],
    ecoheroes: [
      ['Projects/6.Little Eco Heroes Gamified Awareness Platform for Planetary Health & Digital Well-Being/Mobile Game Addiction Dashboard.jpg', 'Little Eco Heroes — Mobile Game Addiction Dashboard (Ages 10–18)'],
      ['Projects/6.Little Eco Heroes Gamified Awareness Platform for Planetary Health & Digital Well-Being/Story Mode UI Design.jpg', 'Little Eco Heroes — Story Mode UI Design'],
      ['Projects/6.Little Eco Heroes Gamified Awareness Platform for Planetary Health & Digital Well-Being/Story Model UI Design.jpg', 'Little Eco Heroes — Interactive Eco Levels'],
      ['Projects/6.Little Eco Heroes Gamified Awareness Platform for Planetary Health & Digital Well-Being/Game Logo.jpg', 'Little Eco Heroes — Game Concept Logo']
    ],
    retail: [
      ['Projects/8.Retail Sales & Outlet Performance Dashboard/1749062340103.jpg', 'Retail Sales — Outlet & Category Insights'],
      ['Projects/8.Retail Sales & Outlet Performance Dashboard/1749062732130.jpg', 'Retail Sales — Location Tier & Fat Content Trends']
    ]
  };

  let activeItems = [];
  let activeIndex = 0;

  function renderLightbox() {
    if (!activeItems.length) return;
    const [src, cap] = activeItems[activeIndex];
    modalImg.src = src;
    if (modalCaption) {
      modalCaption.textContent = `${cap} (${activeIndex + 1} / ${activeItems.length})`;
    }
    const showArrows = activeItems.length > 1 ? 'grid' : 'none';
    if (prevBtn) prevBtn.style.display = showArrows;
    if (nextBtn) nextBtn.style.display = showArrows;
  }

  function openGallery(items, startIdx = 0) {
    activeItems = items;
    activeIndex = startIdx;
    renderLightbox();
    modal.classList.add('open');
  }

  document.querySelectorAll('[data-open-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openGallery;
      if (key && galleries[key]) {
        openGallery(galleries[key], 0);
      }
    });
  });

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const reel = el.closest('[data-reel], .photo-strip');
      if (reel) {
        const group = Array.from(reel.querySelectorAll('[data-lightbox]'));
        const items = group.map((img) => [img.getAttribute('src'), img.getAttribute('alt') || '']);
        const idx = Math.max(0, group.indexOf(el));
        openGallery(items, idx);
      } else {
        const src = el.getAttribute('src') || el.dataset.src;
        const cap = el.getAttribute('alt') || el.dataset.caption || '';
        if (src) openGallery([[src, cap]], 0);
      }
    });
  });

  prevBtn?.addEventListener('click', () => {
    if (!activeItems.length) return;
    activeIndex = (activeIndex - 1 + activeItems.length) % activeItems.length;
    renderLightbox();
  });

  nextBtn?.addEventListener('click', () => {
    if (!activeItems.length) return;
    activeIndex = (activeIndex + 1) % activeItems.length;
    renderLightbox();
  });

  const closeModal = () => modal.classList.remove('open');
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') prevBtn?.click();
    if (e.key === 'ArrowRight') nextBtn?.click();
  });
}

/* --------------------------------------------------------------------------
   6. Contact Form & Copy Email Helper
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const copyBtn = document.getElementById('copy-email-btn');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = 'ravindusubhashanagamage@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = orig; }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#cf-name')?.value.trim();
      const email = form.querySelector('#cf-email')?.value.trim();
      const subject = form.querySelector('#cf-subject')?.value.trim() || 'Portfolio Inquiry';
      const message = form.querySelector('#cf-message')?.value.trim();

      if (!name || !email || !message) return;

      status.textContent = `Thank you, ${name}! Your message is ready—opening your email client or you can reach me directly at ravindusubhashanagamage@gmail.com.`;
      status.classList.add('success');

      const mailto = `mailto:ravindusubhashanagamage@gmail.com?subject=${encodeURIComponent(`[Portfolio] ${subject} — from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
      window.open(mailto, '_blank');
      form.reset();
    });
  }
}

/* --------------------------------------------------------------------------
   7. True 3D Rotating Interactive Globe (Hero Right)
   -------------------------------------------------------------------------- */
function initOrbitalHub() {
  const stage = document.getElementById('hero-globe-stage');
  const canvas = document.getElementById('globe-canvas');
  if (!stage || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imageNodes = Array.from(stage.querySelectorAll('[data-globe-node]'));
  const textTags = Array.from(stage.querySelectorAll('[data-globe-text]'));

  // Fibonacci lattice dots on the 3D sphere surface
  const dotCount = 190;
  const sphereDots = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < dotCount; i++) {
    const y = 1 - (i / (dotCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    sphereDots.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }

  let rotY = 0.4;
  let rotX = 0.24;
  let ringSpin = 0; // Opposite rotation for the Saturn disc & text tags
  let isHovered = false;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let lastTime = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = stage.clientWidth;
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  stage.addEventListener('mouseenter', () => { isHovered = true; });
  stage.addEventListener('mouseleave', () => { isHovered = false; isDragging = false; });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-globe-node]')) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY += dx * 0.007;
    rotX = Math.max(-0.75, Math.min(0.75, rotX + dy * 0.005));
    lastX = e.clientX;
    lastY = e.clientY;
  });

  stage.addEventListener('pointerup', () => { isDragging = false; });

  function project(x, y, z, radius) {
    // Rotate around Y then X
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const persp = 2.7 / (2.7 - z2 * 0.85);
    return {
      sx: x1 * radius * persp,
      sy: y2 * radius * persp,
      z: z2,
      persp
    };
  }

  function latLonToVec(latDeg, lonDeg) {
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    return {
      x: Math.cos(lat) * Math.cos(lon),
      y: -Math.sin(lat),
      z: Math.cos(lat) * Math.sin(lon)
    };
  }

  // Project a point on the centered Saturn ring passing through the middle of the globe
  function projectSaturnRing(angleRad, ringRadius) {
    const tiltZ = -0.22;
    const tiltX = 0.36;
    const rx = Math.cos(angleRad) * ringRadius;
    const rz = Math.sin(angleRad) * ringRadius;
    // Tilt around X
    const y1 = -rz * Math.sin(tiltX);
    const z1 = rz * Math.cos(tiltX);
    // Tilt around Z
    const x2 = rx * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
    const y2 = rx * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
    const persp = 2.7 / (2.7 - (z1 / Math.max(1, ringRadius)) * 0.65);
    return { sx: x2 * persp, sy: y2 * persp, z: z1 / Math.max(1, ringRadius) };
  }

  function drawSaturnArc(cx, cy, ringR, dpr, frontHalf, color, lineW) {
    ctx.beginPath();
    let started = false;
    for (let deg = 0; deg <= 360; deg += 4) {
      const p = projectSaturnRing((deg * Math.PI) / 180, ringR);
      const isFront = p.z >= 0;
      if (isFront === frontHalf) {
        if (!started) { ctx.moveTo(cx + p.sx, cy + p.sy); started = true; }
        else ctx.lineTo(cx + p.sx, cy + p.sy);
      } else {
        started = false;
      }
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineW * dpr;
    ctx.stroke();
  }

  function drawGlobe(radius) {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const dpr = w / Math.max(1, stage.clientWidth);
    const R = radius * dpr;

    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    // 1. Back half of Saturn rings (behind the globe)
    drawSaturnArc(cx, cy, R * 1.36, dpr, false, isLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(245, 158, 11, 0.22)', 1.5);
    drawSaturnArc(cx, cy, R * 1.50, dpr, false, isLight ? 'rgba(79, 70, 229, 0.22)' : 'rgba(129, 140, 248, 0.16)', 1.2);

    // 2. Outer subtle sphere rim
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.36)' : 'rgba(245, 158, 11, 0.28)';
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();

    // 3. Draw latitude parallels & longitude meridians
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = 0; lon <= 360; lon += 8) {
        const v = latLonToVec(lat, lon);
        const p = project(v.x, v.y, v.z, R);
        if (p.z > -0.08) {
          if (!started) { ctx.moveTo(cx + p.sx, cy + p.sy); started = true; }
          else ctx.lineTo(cx + p.sx, cy + p.sy);
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = lat === 0
        ? (isLight ? 'rgba(2, 132, 199, 0.38)' : 'rgba(245, 158, 11, 0.28)')
        : (isLight ? 'rgba(79, 70, 229, 0.20)' : 'rgba(129, 140, 248, 0.16)');
      ctx.lineWidth = (lat === 0 ? 1.4 : 1.0) * dpr;
      ctx.stroke();
    }

    for (let lon = 0; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -90; lat <= 90; lat += 6) {
        const v = latLonToVec(lat, lon);
        const p = project(v.x, v.y, v.z, R);
        if (p.z > -0.08) {
          if (!started) { ctx.moveTo(cx + p.sx, cy + p.sy); started = true; }
          else ctx.lineTo(cx + p.sx, cy + p.sy);
        } else {
          started = false;
        }
      }
      ctx.strokeStyle = isLight ? 'rgba(79, 70, 229, 0.20)' : 'rgba(129, 140, 248, 0.16)';
      ctx.lineWidth = 1.0 * dpr;
      ctx.stroke();
    }

    // 4. Draw 3D surface dots
    for (const d of sphereDots) {
      const p = project(d.x, d.y, d.z, R);
      const depth = (p.z + 1) * 0.5;
      if (p.z < -0.2) continue;
      ctx.beginPath();
      ctx.arc(cx + p.sx, cy + p.sy, (1.1 + depth * 1.9) * dpr, 0, Math.PI * 2);
      ctx.fillStyle = depth > 0.62
        ? (isLight ? `rgba(2, 132, 199, ${(0.28 + depth * 0.55).toFixed(2)})` : `rgba(251, 191, 36, ${(0.18 + depth * 0.55).toFixed(2)})`)
        : (isLight ? `rgba(79, 70, 229, ${(0.18 + depth * 0.42).toFixed(2)})` : `rgba(129, 140, 248, ${(0.12 + depth * 0.4).toFixed(2)})`);
      ctx.fill();
    }

    // 5. Front half of Saturn rings (wrapping over the globe)
    drawSaturnArc(cx, cy, R * 1.36, dpr, true, isLight ? 'rgba(2, 132, 199, 0.72)' : 'rgba(251, 191, 36, 0.62)', 2.0);
    drawSaturnArc(cx, cy, R * 1.50, dpr, true, isLight ? 'rgba(79, 70, 229, 0.56)' : 'rgba(129, 140, 248, 0.48)', 1.4);
  }

  function updateDomItems(radius) {
    imageNodes.forEach((node) => {
      const lat = parseFloat(node.dataset.lat || '0');
      const lon = parseFloat(node.dataset.lon || '0');
      const v = latLonToVec(lat, lon);
      const p = project(v.x, v.y, v.z, radius);

      // Disappear smoothly on the back hemisphere (z < -0.1)
      const vis = Math.max(0, Math.min(1, (p.z + 0.12) / 0.55));
      const hoverBoost = node.matches(':hover') ? 1.18 : 1;
      const scale = (0.55 + vis * 0.52) * hoverBoost;

      node.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      node.style.opacity = vis.toFixed(3);
      node.style.zIndex = p.z > 0 ? String(Math.round(10 + p.z * 20)) : '0';
      node.style.pointerEvents = p.z > -0.02 ? 'auto' : 'none';
      node.style.filter = p.z < 0.15 ? `blur(${((0.15 - p.z) * 4).toFixed(1)}px)` : 'none';
    });

    // Text tags orbit along the Saturn ring in the OPPOSITE direction!
    textTags.forEach((tag, idx) => {
      const angle = ringSpin + (idx * Math.PI * 2) / Math.max(1, textTags.length);
      const p = projectSaturnRing(angle, radius * 1.43);

      const vis = Math.max(0, Math.min(1, (p.z + 0.35) / 0.7));
      const scale = 0.72 + vis * 0.36;
      tag.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      tag.style.opacity = vis.toFixed(3);
      tag.style.zIndex = p.z > 0 ? '25' : '0';
    });
  }

  function tick(now) {
    const dt = now - lastTime;
    lastTime = now;
    if (!isHovered && !isDragging) {
      rotY += dt * 0.00028;
      ringSpin -= dt * 0.00017; // Slower opposite rotation for readable Saturn disc text
    }

    const radius = stage.clientWidth * 0.295;
    drawGlobe(radius);
    updateDomItems(radius);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  imageNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const filter = node.dataset.filter;
      if (filter) {
        const tab = document.querySelector(`.filter-tab[data-filter="${filter}"]`);
        tab?.click();
      }
      const targetSel = node.dataset.target;
      const targetEl = targetSel ? document.querySelector(targetSel) : null;
      if (!targetEl) return;

      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.classList.remove('spotlight-flash');
      void targetEl.offsetWidth;
      targetEl.classList.add('spotlight-flash');
    });
  });
}
