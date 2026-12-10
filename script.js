/* ==========================================================================
   Lattex — Hyper-Realistic Minimalist Animations & Interactions (Build 86)
   Zero dependencies · 60fps Retina Canvas · Respects prefers-reduced-motion
   ========================================================================== */
(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function isDark() {
    const attr = document.documentElement.dataset.appearance;
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    return darkQuery.matches;
  }

  /* ------------------------------------------------------------------------
     1. Appearance Toggle & Liquid Glass Specular Pointer Tracking
     ------------------------------------------------------------------------ */
  const toggleBtn = document.querySelector('[data-appearance-toggle]');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      document.documentElement.dataset.appearance = next;
      try { localStorage.setItem('lattex-appearance', next); } catch {}
      window.dispatchEvent(new CustomEvent('lattex:theme'));
    });
  }

  darkQuery.addEventListener('change', () => {
    window.dispatchEvent(new CustomEvent('lattex:theme'));
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll('.glass').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }, { passive: true });
    });
  }

  /* ------------------------------------------------------------------------
     2. Calm Scroll Reveal (progressive, never leaves visible elements dim)
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-shown');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.05) {
        el.classList.add('is-shown');
      } else {
        io.observe(el);
      }
    });
  } else {
    reveals.forEach((el) => el.classList.add('is-shown'));
  }

  /* ------------------------------------------------------------------------
     3. Interactive Marginalia Spine (Spine.swift)
     ------------------------------------------------------------------------ */
  const spineItems = Array.from(document.querySelectorAll('.spine__item'));
  if (spineItems.length) {
    const targets = spineItems
      .map((btn) => ({ btn, el: document.querySelector(btn.dataset.target) }))
      .filter((t) => t.el);

    spineItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = document.querySelector(btn.dataset.target);
        if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });

    const updateSpine = () => {
      const probe = window.scrollY + window.innerHeight * 0.36;
      let active = targets[0];
      for (const t of targets) {
        if (t.el.offsetTop <= probe) active = t;
      }
      targets.forEach((t) => t.btn.classList.toggle('is-active', t === active));
    };

    window.addEventListener('scroll', updateSpine, { passive: true });
    updateSpine();
  }

  /* ------------------------------------------------------------------------
     4. Hyper-Realistic Ambient Optical Caustics (Hero Fluted Glass Light)
     ------------------------------------------------------------------------ */
  const causticCanvas = document.getElementById('hero-caustics');
  if (causticCanvas && !prefersReducedMotion) {
    const ctx = causticCanvas.getContext('2d');
    let raf = 0;
    let visible = true;
    let w = 0, h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = causticCanvas.clientWidth;
      h = causticCanvas.clientHeight;
      causticCanvas.width = Math.max(1, Math.floor(w * dpr));
      causticCanvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawCaustics = (now) => {
      if (!visible) { raf = 0; return; }
      const t = now * 0.00038;
      ctx.clearRect(0, 0, w, h);

      const dark = isDark();
      const ox = w * 0.71;
      const oy = h * 0.54;

      // Subtle fluted glass caustic rays gently breathing in morning light
      for (let i = 0; i < 7; i++) {
        const angle = 2.08 + i * 0.27 + Math.sin(t + i * 0.9) * 0.035;
        const len = Math.min(w, h) * (0.28 + 0.09 * Math.sin(t * 1.2 + i));
        const spread = 24 + 10 * Math.cos(t * 0.8 + i * 1.4);

        const x1 = ox + Math.cos(angle) * 56;
        const y1 = oy + Math.sin(angle) * 42;
        const x2 = ox + Math.cos(angle) * (56 + len);
        const y2 = oy + Math.sin(angle) * (42 + len * 0.72);

        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        const alpha = (dark ? 0.14 : 0.16) * (0.72 + 0.28 * Math.sin(t * 1.4 + i * 1.1));
        grad.addColorStop(0, `rgba(232, 166, 86, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(212, 138, 59, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(212, 138, 59, 0)');

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2 - Math.sin(angle) * spread, y2 + Math.cos(angle) * spread * 0.6);
        ctx.lineTo(x2 + Math.sin(angle) * spread, y2 - Math.cos(angle) * spread * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(drawCaustics);
    };

    const obs = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(drawCaustics);
    }, { threshold: 0.01 });

    resize();
    window.addEventListener('resize', resize, { passive: true });
    obs.observe(causticCanvas);
    raf = requestAnimationFrame(drawCaustics);
  }

  /* ------------------------------------------------------------------------
     5. Living Build 86 Manuscript: OpeningSourceView + Write/Source/Proof
     ------------------------------------------------------------------------ */
  const modePill = document.querySelector('[data-mode-pill]');
  const modeBtns = Array.from(document.querySelectorAll('[data-mode-btn]'));
  const modeViews = Array.from(document.querySelectorAll('[data-mode-view]'));
  const statusText = document.querySelector('[data-stage-status]');
  const openingOverlay = document.getElementById('opening-overlay');
  const openingLinesEl = document.getElementById('opening-lines');
  const openingPhaseEl = document.getElementById('opening-phase');
  const replayBtn = document.getElementById('replay-opening');

  const statusCopy = {
    write: 'Continuous paper · Latin Modern',
    source: 'Verbatim .tex source · 3 ink tones',
    proof: 'Compiled on-device by TeXEngine · 0.18 s'
  };

  function setPaperMode(mode) {
    const idx = ['write', 'source', 'proof'].indexOf(mode);
    if (idx === -1 || !modePill) return;
    modePill.dataset.index = String(idx);
    modeBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.modeBtn === mode)));
    modeViews.forEach((v) => {
      v.hidden = v.dataset.modeView !== mode;
    });
    if (statusText) statusText.textContent = statusCopy[mode];
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (openingOverlay) openingOverlay.classList.add('is-done');
      setPaperMode(btn.dataset.modeBtn);
    });
  });

  // Authentic OpeningSourceView typing cadence (41ms char, 22ms space, 160ms line break)
  const openingScript = [
    { raw: '\\documentclass[11pt,a4paper]{article}', phase: 'Reading the manuscript…' },
    { raw: '\\usepackage{amsmath,amsthm,pgfplots}', phase: 'Reading the manuscript…' },
    { raw: '\\title{Minimal Surfaces and Equilibrium}', phase: 'Following the references…' },
    { raw: '\\begin{theorem}[Euler--Lagrange]', phase: 'Setting the first page…' },
    { raw: '  A = 2\\pi \\int_{-h}^{h} r(z)\\sqrt{1 + r\'(z)^2}\\,dz', phase: 'Setting the first page…' }
  ];

  function colorizeTeX(line) {
    return line
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/(\\begin|\\end)(\{)([^}]+)(\})/g, '<span class="tok-cmd">$1</span><span class="tok-brace">$2</span><span class="tok-env">$3</span><span class="tok-brace">$4</span>')
      .replace(/(\\[a-zA-Z]+)/g, '<span class="tok-cmd">$1</span>')
      .replace(/([{}[\]])/g, '<span class="tok-brace">$1</span>');
  }

  let typingTimer = 0;
  function runOpeningSequence() {
    if (!openingOverlay || !openingLinesEl) return;
    clearTimeout(typingTimer);

    if (prefersReducedMotion) {
      openingOverlay.classList.add('is-done');
      setPaperMode('write');
      return;
    }

    openingOverlay.classList.remove('is-done');
    openingLinesEl.innerHTML = '';
    setPaperMode('write');

    let lineIdx = 0;
    let charIdx = 0;
    const rendered = [];

    const step = () => {
      if (lineIdx >= openingScript.length) {
        if (openingPhaseEl) openingPhaseEl.textContent = 'Ready · opening Write';
        typingTimer = setTimeout(() => {
          openingOverlay.classList.add('is-done');
        }, 420);
        return;
      }

      const current = openingScript[lineIdx];
      if (openingPhaseEl) openingPhaseEl.textContent = current.phase;

      const slice = current.raw.slice(0, charIdx);
      const htmlLines = rendered
        .map((r) => `<div class="opening-line">${colorizeTeX(r)}</div>`)
        .concat(`<div class="opening-line">${colorizeTeX(slice)}<span class="opening-caret"></span></div>`);
      openingLinesEl.innerHTML = htmlLines.join('');

      if (charIdx < current.raw.length) {
        const ch = current.raw[charIdx];
        charIdx++;
        typingTimer = setTimeout(step, ch === ' ' ? 10 : 18);
      } else {
        rendered.push(current.raw);
        lineIdx++;
        charIdx = 0;
        typingTimer = setTimeout(step, 95);
      }
    };

    step();
  }

  if (openingOverlay) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      let played = false;
      const obs = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !played) {
          played = true;
          runOpeningSequence();
          obs.disconnect();
        }
      }, { threshold: 0.25 });
      obs.observe(openingOverlay);
    } else {
      openingOverlay.classList.add('is-done');
    }
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', runOpeningSequence);
  }

  // Interactive equation slots & presets inside Write mode
  const mathBlock = document.getElementById('interactive-math');
  const mathExpr = document.getElementById('math-expr');
  const mathTexLabel = document.getElementById('math-tex-token');
  const mathPresetBtns = Array.from(document.querySelectorAll('[data-math-preset]'));

  const mathPresets = {
    catenoid: {
      html: `
        <button type="button" class="math-slot" data-tok="A = 2\\pi"><i>A</i> = 2&pi;</button>
        <button type="button" class="math-slot" data-tok="\\int_{-h}^{h}">
          <span class="math-int"><span class="math-int__sym">&int;</span><span class="math-int__limits"><span><i>h</i></span><span>&minus;<i>h</i></span></span></span>
        </button>
        <button type="button" class="math-slot" data-tok="r(z)"><i>r</i>(<i>z</i>)</button>
        <button type="button" class="math-slot is-active" data-tok="\\sqrt{1 + r'(z)^2}\\,dz">&radic;<span style="border-top:1px solid currentColor;padding-top:1px">1 + <i>r</i>&prime;(<i>z</i>)<sup>2</sup></span>&thinsp;<i>dz</i></button>
      `,
      token: "\\sqrt{1 + r'(z)^2}\\,dz"
    },
    euler: {
      html: `
        <button type="button" class="math-slot" data-tok="\\frac{\\partial \\mathcal{L}}{\\partial r}">&part;<i>L</i>/&part;<i>r</i></button>
        <span>&minus;</span>
        <button type="button" class="math-slot is-active" data-tok="\\frac{d}{dz}\\!\\left(\\frac{\\partial \\mathcal{L}}{\\partial r'}\\right)"><i>d</i>/<i>dz</i>(&part;<i>L</i>/&part;<i>r</i>&prime;)</button>
        <button type="button" class="math-slot" data-tok="= 0">= 0</button>
      `,
      token: "\\frac{d}{dz}\\!\\left(\\frac{\\partial \\mathcal{L}}{\\partial r'}\\right)"
    },
    solution: {
      html: `
        <button type="button" class="math-slot" data-tok="r(z) = c"><i>r</i>(<i>z</i>) = <i>c</i></button>
        <button type="button" class="math-slot is-active" data-tok="\\cosh\\!\\left(\\frac{z}{c}\\right)">cosh(<i>z</i> / <i>c</i>)</button>
        <button type="button" class="math-slot" data-tok="\\quad z \\in [-h, h]">, &nbsp; <i>z</i> &isin; [&minus;<i>h</i>, <i>h</i>]</button>
      `,
      token: "\\cosh\\!\\left(\\frac{z}{c}\\right)"
    }
  };

  function bindMathSlots() {
    if (!mathExpr) return;
    mathExpr.querySelectorAll('.math-slot').forEach((slot) => {
      slot.addEventListener('click', () => {
        mathExpr.querySelectorAll('.math-slot').forEach((s) => s.classList.remove('is-active'));
        slot.classList.add('is-active');
        if (mathBlock) mathBlock.classList.add('is-selected');
        if (mathTexLabel) mathTexLabel.textContent = slot.dataset.tok;
      });
    });
  }

  mathPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.mathPreset;
      const preset = mathPresets[key];
      if (!preset || !mathExpr) return;
      mathPresetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      mathExpr.innerHTML = preset.html;
      if (mathTexLabel) mathTexLabel.textContent = preset.token;
      bindMathSlots();
    });
  });
  bindMathSlots();

  /* ------------------------------------------------------------------------
     6. Hyper-Realistic Interactive Scientific Plot (Canvas 2D, Spring Physics)
     ------------------------------------------------------------------------ */
  const plotCanvas = document.getElementById('plot-canvas');
  const plotLoupe = document.getElementById('plot-loupe');
  const zetaInput = document.getElementById('slider-zeta');
  const omegaInput = document.getElementById('slider-omega');
  const zetaOut = document.getElementById('out-zeta');
  const omegaOut = document.getElementById('out-omega');
  const plotFormula = document.getElementById('plot-formula');

  if (plotCanvas) {
    const ctx = plotCanvas.getContext('2d');
    const state = {
      targetZeta: 0.34,
      targetOmega: 3.6,
      zeta: 0.34,
      omega: 3.6,
      hoverT: 1.65,
      targetHoverT: 1.65,
      pointerActive: false,
      phase: 0,
      visible: true
    };

    const measuredPts = [0.25, 0.72, 1.18, 1.65, 2.15, 2.68, 3.25, 3.85, 4.45, 5.10];

    const evalY = (t, z, w) => Math.exp(-z * t) * Math.cos(w * t);
    const evalDy = (t, z, w) => -Math.exp(-z * t) * (z * Math.cos(w * t) + w * Math.sin(w * t));

    const updateFormula = () => {
      const z = state.targetZeta.toFixed(2);
      const w = state.targetOmega.toFixed(1);
      if (zetaOut) zetaOut.textContent = z;
      if (omegaOut) omegaOut.textContent = `${w} rad/s`;
      if (plotFormula) plotFormula.textContent = `\\addplot { exp(-${z}*x) * cos(${w}*x) }`;
    };

    if (zetaInput) {
      zetaInput.addEventListener('input', () => {
        state.targetZeta = parseFloat(zetaInput.value);
        updateFormula();
      });
    }
    if (omegaInput) {
      omegaInput.addEventListener('input', () => {
        state.targetOmega = parseFloat(omegaInput.value);
        updateFormula();
      });
    }

    let cw = 0, ch = 0;
    const pad = { top: 26, right: 24, bottom: 36, left: 46 };
    const tMax = 6.0;

    const resizePlot = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = plotCanvas.clientWidth;
      ch = plotCanvas.clientHeight;
      plotCanvas.width = Math.max(1, Math.floor(cw * dpr));
      plotCanvas.height = Math.max(1, Math.floor(ch * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const toX = (t) => pad.left + (t / tMax) * (cw - pad.left - pad.right);
    const toY = (y) => pad.top + ((1.18 - y) / 2.36) * (ch - pad.top - pad.bottom);

    const handlePointer = (e) => {
      const rect = plotCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const t = ((x - pad.left) / (cw - pad.left - pad.right)) * tMax;
      state.targetHoverT = Math.max(0.05, Math.min(tMax - 0.05, t));
      state.pointerActive = true;
      if (plotLoupe) plotLoupe.classList.add('is-visible');
    };

    plotCanvas.addEventListener('pointermove', handlePointer);
    plotCanvas.addEventListener('pointerdown', handlePointer);
    plotCanvas.addEventListener('pointerleave', () => {
      state.pointerActive = false;
    });

    const drawPlot = (now) => {
      // Smooth spring interpolation toward target parameters
      state.zeta += (state.targetZeta - state.zeta) * 0.14;
      state.omega += (state.targetOmega - state.omega) * 0.14;

      if (!state.pointerActive && !prefersReducedMotion) {
        // Gentle autonomous inspection sweep when idle
        state.targetHoverT = 2.6 + Math.sin(now * 0.00045) * 1.9;
      }
      state.hoverT += (state.targetHoverT - state.hoverT) * 0.12;

      const dark = isDark();
      const ink = dark ? '#F2ECE4' : '#1B1410';
      const quiet = dark ? 'rgba(242,236,228,0.36)' : 'rgba(27,20,16,0.38)';
      const grid = dark ? 'rgba(242,236,228,0.08)' : 'rgba(27,20,16,0.07)';
      const mark = dark ? '#EA743B' : '#C74B1B';
      const envCol = dark ? 'rgba(229,160,82,0.34)' : 'rgba(196,122,42,0.38)';

      ctx.clearRect(0, 0, cw, ch);

      // Subtle hairline coordinate grid
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      for (let gt = 0; gt <= 6; gt++) {
        const x = Math.round(toX(gt)) + 0.5;
        ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, ch - pad.bottom); ctx.stroke();
      }
      for (const gy of [-1, -0.5, 0, 0.5, 1]) {
        const y = Math.round(toY(gy)) + 0.5;
        ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(cw - pad.right, y); ctx.stroke();
      }

      // Zero axis
      ctx.strokeStyle = quiet;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, Math.round(toY(0)) + 0.5);
      ctx.lineTo(cw - pad.right, Math.round(toY(0)) + 0.5);
      ctx.stroke();

      // Axis labels in LM Mono
      ctx.fillStyle = quiet;
      ctx.font = '11px "LM Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      for (let gt = 0; gt <= 6; gt++) {
        ctx.fillText(`${gt}s`, toX(gt), ch - pad.bottom + 18);
      }
      ctx.textAlign = 'right';
      for (const gy of [-1, 0, 1]) {
        ctx.fillText(gy.toFixed(1), pad.left - 10, toY(gy) + 4);
      }

      // Exponential decay envelopes (+e^-zt and -e^-zt)
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = envCol;
      ctx.lineWidth = 1.1;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const t = (i / 140) * tMax;
          const x = toX(t);
          const y = toY(sign * Math.exp(-state.zeta * t));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Subtle shaded area under curve
      const areaGrad = ctx.createLinearGradient(0, pad.top, 0, ch - pad.bottom);
      areaGrad.addColorStop(0, dark ? 'rgba(234,116,59,0.12)' : 'rgba(199,75,27,0.08)');
      areaGrad.addColorStop(0.5, 'rgba(199,75,27,0)');
      areaGrad.addColorStop(1, dark ? 'rgba(234,116,59,0.08)' : 'rgba(199,75,27,0.06)');
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      for (let i = 0; i <= 220; i++) {
        const t = (i / 220) * tMax;
        ctx.lineTo(toX(t), toY(evalY(t, state.zeta, state.omega)));
      }
      ctx.lineTo(toX(tMax), toY(0));
      ctx.closePath();
      ctx.fill();

      // Primary ink curve
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.85;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 260; i++) {
        const t = (i / 260) * tMax;
        const x = toX(t);
        const y = toY(evalY(t, state.zeta, state.omega));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Measured discrete coordinate nodes
      for (const pt of measuredPts) {
        const px = toX(pt);
        const py = toY(evalY(pt, state.zeta, state.omega));
        ctx.fillStyle = dark ? '#191411' : '#FFFFFF';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Live inspected point, tangent line & crosshair
      const ht = state.hoverT;
      const hy = evalY(ht, state.zeta, state.omega);
      const slope = evalDy(ht, state.zeta, state.omega);
      const hx = toX(ht);
      const hyPx = toY(hy);

      // Vertical hairline guide
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = mark;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, ch - pad.bottom);
      ctx.stroke();
      ctx.restore();

      // Short tangent segment showing exact local derivative
      const dt = 0.34;
      ctx.strokeStyle = mark;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(toX(ht - dt), toY(hy - slope * dt));
      ctx.lineTo(toX(ht + dt), toY(hy + slope * dt));
      ctx.stroke();

      // Glowing mark bead
      ctx.fillStyle = dark ? 'rgba(234,116,59,0.22)' : 'rgba(199,75,27,0.16)';
      ctx.beginPath();
      ctx.arc(hx, hyPx, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = mark;
      ctx.beginPath();
      ctx.arc(hx, hyPx, 4.2, 0, Math.PI * 2);
      ctx.fill();

      if (plotLoupe) {
        plotLoupe.classList.add('is-visible');
        plotLoupe.textContent = `t = ${ht.toFixed(2)}s · y = ${hy >= 0 ? '+' : ''}${hy.toFixed(3)} · y' = ${slope >= 0 ? '+' : ''}${slope.toFixed(2)}`;
      }

      if (state.visible && !prefersReducedMotion) {
        requestAnimationFrame(drawPlot);
      }
    };

    const obs = new IntersectionObserver((entries) => {
      state.visible = entries[0].isIntersecting;
      if (state.visible) requestAnimationFrame(drawPlot);
    }, { threshold: 0.05 });

    resizePlot();
    updateFormula();
    window.addEventListener('resize', resizePlot, { passive: true });
    window.addEventListener('lattex:theme', () => requestAnimationFrame(drawPlot));
    obs.observe(plotCanvas);
    requestAnimationFrame(drawPlot);
  }

  /* ------------------------------------------------------------------------
     7. Hardware Continuity Choreographer (iPhone Duo Poses & iPad)
     ------------------------------------------------------------------------ */
  const duoDevice = document.getElementById('duo-device');
  const poseBtns = Array.from(document.querySelectorAll('[data-pose-btn]'));
  const poseCaption = document.getElementById('pose-caption');

  const poseCaptions = {
    folded: '5.4″ Cover Display — Browse documents, review saved passages, and jot quick equations one-handed.',
    open: '7.6″ Unfolded Inner Display — Continuous working paper with Marginalia spine and Liquid Glass pill. Your exact caret stays locked across the fold.',
    companion: 'Duo Split Reference — Keep a reference PDF or compiled Proof open beside your manuscript without leaving the paper.',
    ipad: 'iPad Multi-Window & Apple Pencil — Full hardware keyboard shortcuts, side-by-side papers, and hover precision.'
  };

  poseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pose = btn.dataset.poseBtn;
      if (!duoDevice) return;
      duoDevice.dataset.pose = pose;
      poseBtns.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      if (poseCaption && poseCaptions[pose]) poseCaption.textContent = poseCaptions[pose];
    });
  });

  /* ------------------------------------------------------------------------
     8. Interactive 53-Template Publisher Index (\begin{templates})
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('[data-tpl-filter]'));
  const tplRows = Array.from(document.querySelectorAll('[data-tpl-row]'));
  const tpKicker = document.getElementById('tp-kicker');
  const tpTitle = document.getElementById('tp-title');
  const tpCols = document.getElementById('tp-cols');
  const tpClass = document.getElementById('tp-class');
  const tpNote = document.getElementById('tp-note');

  function activateTemplateRow(row) {
    tplRows.forEach((r) => r.classList.remove('is-active'));
    row.classList.add('is-active');
    if (tpKicker) tpKicker.textContent = row.dataset.tplCat || 'Template';
    if (tpTitle) tpTitle.textContent = row.dataset.tplTitle || '';
    if (tpClass) tpClass.textContent = row.dataset.tplClass || '';
    if (tpNote) tpNote.textContent = row.dataset.tplNote || '';
    if (tpCols) {
      tpCols.classList.toggle('tp-cols--single', row.dataset.tplCols === '1');
    }
  }

  tplRows.forEach((row) => {
    row.addEventListener('mouseenter', () => activateTemplateRow(row));
    row.addEventListener('click', () => activateTemplateRow(row));
    row.addEventListener('focus', () => activateTemplateRow(row));
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.tplFilter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let firstVisible = null;
      tplRows.forEach((row) => {
        const show = cat === 'all' || row.dataset.tplGroup === cat;
        row.hidden = !show;
        if (show && !firstVisible) firstVisible = row;
      });
      if (firstVisible) activateTemplateRow(firstVisible);
    });
  });
})();
