(() => {
  // 1. Explicit, WCAG-friendly silent loop toggle on the homepage SPH showcase.
  // Never auto-downloads video on initial load; respects reduced motion and Save-Data.
  const video = document.getElementById('sph-hero-video');
  const toggle = document.getElementById('sph-loop-toggle');
  if (video && toggle) {
    const syncLabel = () => {
      toggle.textContent = video.paused ? 'Play preview' : 'Pause preview';
    };
    toggle.addEventListener('click', async () => {
      if (video.paused) {
        if (video.preload === 'none') {
          video.preload = 'auto';
        }
        try {
          await video.play();
        } catch (_) {
          // Fallback: reveal native controls if playback is blocked.
          video.controls = true;
        }
      } else {
        video.pause();
      }
      syncLabel();
    });
    video.addEventListener('play', syncLabel);
    video.addEventListener('pause', syncLabel);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.addEventListener('change', (e) => {
      if (e.matches && !video.paused) {
        video.pause();
        syncLabel();
      }
    });
    syncLabel();
  }

  // 2. Keep accessible label on color scheme button synchronized.
  const schemeBtn = document.getElementById('dark-mode-toggle');
  const updateSchemeLabel = () => {
    if (!schemeBtn) return;
    const isDark = document.documentElement.dataset.scheme === 'dark';
    schemeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  updateSchemeLabel();
  window.addEventListener('onColorSchemeChange', updateSchemeLabel);

  // 3. Progressive IntersectionObserver fallback for video[loading="lazy"].
  if (!Object.hasOwn(HTMLMediaElement.prototype, 'loading') && 'IntersectionObserver' in window) {
    const lazyMedia = document.querySelectorAll('video[loading="lazy"]');
    if (lazyMedia.length) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const media = entry.target;
            if (media.dataset.poster) {
              media.poster = media.dataset.poster;
              delete media.dataset.poster;
            }
            if (media.dataset.preload) {
              media.preload = media.dataset.preload;
              delete media.dataset.preload;
            }
            media.load();
            obs.unobserve(media);
          }
        },
        { rootMargin: '200px 0px' }
      );
      for (const media of lazyMedia) {
        if (media.hasAttribute('poster')) {
          media.dataset.poster = media.getAttribute('poster');
          media.removeAttribute('poster');
        }
        if (media.hasAttribute('preload') && media.getAttribute('preload') !== 'none') {
          media.dataset.preload = media.getAttribute('preload');
        }
        media.preload = 'none';
        observer.observe(media);
      }
    }
  }
})();
