(() => {
  // Appearance switcher (light / dark)
  const toggle = document.querySelector('[data-appearance-toggle]');
  if (toggle) {
    const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
    const current = () => document.documentElement.dataset.appearance || (prefersDark() ? 'dark' : 'light');
    toggle.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.appearance = next;
      try { localStorage.setItem('lattex-appearance', next); } catch {}
    });
  }

  // Device showcase tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-device]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"][data-panel]'));
  if (tabs.length) {
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.device;
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        panels.forEach((p) => { p.hidden = p.dataset.panel !== target; });
      });
    });
  }

  // Screenshot lightbox
  const dialog = document.getElementById('lightbox');
  const dialogImg = dialog ? dialog.querySelector('img') : null;
  if (dialog && dialogImg) {
    document.querySelectorAll('[data-zoom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (!img) return;
        dialogImg.src = img.src;
        dialogImg.alt = img.alt;
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    const closeBtn = dialog.querySelector('[data-lightbox-close]');
    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  }
})();
