document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. Persistent Dark / Light Mode
     ========================================================= */
  const STORAGE_KEY = 'next-party-theme';
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    const validTheme = theme === 'dark' ? 'dark' : 'light';
    rootEl.setAttribute('data-theme', validTheme);
    try {
      localStorage.setItem(STORAGE_KEY, validTheme);
    } catch (_) {}

    if (themeLabel) {
      themeLabel.textContent = validTheme === 'dark' ? 'สว่าง' : 'มืด';
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        validTheme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'
      );
    }
  }

  applyTheme(rootEl.getAttribute('data-theme') || 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      applyTheme(e.newValue);
    }
  });

  /* =========================================================
     2. Mobile & Tablet Drawer Navigation
     ========================================================= */
  const hamburger = document.getElementById('nav-hamburger');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  function toggleDrawer(forceState) {
    if (!hamburger || !mobileDrawer) return;
    const isOpen = typeof forceState === 'boolean'
      ? forceState
      : !mobileDrawer.classList.contains('open');

    mobileDrawer.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('drawer-open', isOpen);
  }

  if (hamburger && mobileDrawer) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrawer();
    });

    mobileDrawer.addEventListener('click', (e) => {
      if (
        e.target === mobileDrawer ||
        e.target.closest('a') ||
        e.target.closest('[data-close-drawer]')
      ) {
        toggleDrawer(false);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && mobileDrawer.classList.contains('open')) {
        toggleDrawer(false);
      }
    });
  }

  /* =========================================================
     3. Desktop Sliding Pill Indicator
     ========================================================= */
  const pillBar = document.querySelector('.nav-pill-bar');
  const pillLinks = Array.from(document.querySelectorAll('.nav-pill-link'));
  const sliderEl = document.querySelector('.nav-sliding-indicator');

  if (pillBar && pillLinks.length > 0 && sliderEl) {
    const activeLink = pillBar.querySelector('.nav-pill-link.is-active') || pillLinks[0];

    function moveSliderTo(targetLink) {
      if (!targetLink || pillBar.offsetParent === null) return;
      pillLinks.forEach((link) => {
        link.classList.toggle('is-highlighted', link === targetLink);
      });
      sliderEl.style.width = `${targetLink.offsetWidth}px`;
      sliderEl.style.transform = `translateX(${targetLink.offsetLeft}px)`;
      sliderEl.style.opacity = '1';
    }

    const syncSlider = () => moveSliderTo(activeLink);

    requestAnimationFrame(syncSlider);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncSlider);
    }
    window.addEventListener('resize', syncSlider);

    pillLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveSliderTo(link));
      link.addEventListener('focus', () => moveSliderTo(link));
    });

    pillBar.addEventListener('mouseleave', syncSlider);
  }

  /* =========================================================
     4. Home Intro vs Direct Home (#home) Logic
     ========================================================= */
  const stage = document.getElementById('stage');
  if (!stage) return;

  const progressTrack = document.getElementById('progress-track');
  const progressFill = document.getElementById('progress-fill');
  const stepScrubber = document.getElementById('step-scrubber');
  const dots = Array.from(document.querySelectorAll('.step-dot'));
  const scrollCue = document.getElementById('scroll-cue');
  const cursorGlow = document.getElementById('cursor-glow');

  const layerNext = document.getElementById('layer-next');
  const layerWelcome = document.getElementById('layer-welcome');
  const wordWelcome = document.getElementById('word-welcome');
  const wordTo = document.getElementById('word-to');
  const pillarRow = document.getElementById('pillar-row');
  const teamBackdrop = document.getElementById('team-backdrop');
  const mainHomeFeed = document.getElementById('main-home-feed');

  const skipIntroOnLoad = window.location.hash === '#home';
  let currentStep = skipIntroOnLoad ? 3 : 0;
  let isTransitioning = false;
  let touchStartY = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function updateStep(stepIndex, instant = false) {
    currentStep = clamp(stepIndex, 0, 3);

    const springCurve = instant
      ? 'none'
      : 'opacity 0.62s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.16, 1, 0.3, 1), filter 0.62s ease';

    [layerNext, layerWelcome, wordWelcome, wordTo, pillarRow, teamBackdrop, mainHomeFeed].forEach((el) => {
      if (el) el.style.transition = springCurve;
    });

    const pct = (currentStep / 3) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressTrack) progressTrack.style.opacity = currentStep === 3 ? '0' : '1';
    if (stepScrubber) stepScrubber.style.opacity = currentStep === 3 ? '0.45' : '1';
    if (scrollCue) scrollCue.style.opacity = currentStep === 0 ? '1' : '0';

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentStep);
    });

    if (layerNext) {
      if (currentStep === 0) {
        layerNext.style.visibility = 'visible';
        layerNext.style.opacity = '1';
        layerNext.style.filter = 'blur(0px)';
        layerNext.style.transform = 'translate3d(0, 0, 0) scale(1)';
      } else {
        layerNext.style.opacity = '0';
        layerNext.style.filter = 'blur(8px)';
        layerNext.style.transform = 'translate3d(0, -56px, 0) scale(1.08)';
        setTimeout(() => {
          if (currentStep !== 0) layerNext.style.visibility = 'hidden';
        }, instant ? 0 : 500);
      }
    }

    if (layerWelcome) {
      if (currentStep === 1 || currentStep === 2) {
        layerWelcome.style.visibility = 'visible';
        layerWelcome.style.opacity = '1';
        layerWelcome.style.filter = 'blur(0px)';
        layerWelcome.style.transform = 'translate3d(0, 0, 0) scale(1)';
      } else {
        layerWelcome.style.opacity = '0';
        layerWelcome.style.filter = 'blur(8px)';
        layerWelcome.style.transform = currentStep === 0
          ? 'translate3d(0, 52px, 0) scale(0.92)'
          : 'translate3d(0, -52px, 0) scale(1.06)';
        setTimeout(() => {
          if (currentStep !== 1 && currentStep !== 2) {
            layerWelcome.style.visibility = 'hidden';
          }
        }, instant ? 0 : 500);
      }
    }

    if (wordTo) {
      if (currentStep >= 2) {
        wordTo.style.opacity = '1';
        wordTo.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
      } else {
        wordTo.style.opacity = '0';
        wordTo.style.transform = 'translate3d(38px, 8px, 0) scale(0.8) rotate(-8deg)';
      }
    }

    if (pillarRow) {
      pillarRow.style.opacity = currentStep === 2 ? '1' : '0.88';
      pillarRow.style.transform = currentStep === 2 ? 'translateY(0) scale(1)' : 'translateY(6px) scale(0.98)';
    }

    if (teamBackdrop) {
      teamBackdrop.style.opacity = currentStep === 3 ? '1' : '0';
      teamBackdrop.style.transform = currentStep === 3 ? 'scale(1)' : 'scale(1.07)';
    }

    if (mainHomeFeed) {
      const isMain = currentStep === 3;
      mainHomeFeed.classList.toggle('is-active', isMain);
      mainHomeFeed.setAttribute('aria-hidden', String(!isMain));
      if (isMain) {
        revealFeedItems();
      }
    }
  }

  function goStep(next) {
    if (isTransitioning || next === currentStep) return;
    isTransitioning = true;
    updateStep(next, false);
    setTimeout(() => {
      isTransitioning = false;
    }, 540);
  }

  document.querySelectorAll('[data-nav="home"]').forEach((homeLink) => {
    homeLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentStep !== 3) {
        updateStep(3, false);
      }
      if (mainHomeFeed) {
        mainHomeFeed.scrollTo({ top: 0, behavior: 'smooth' });
      }
      window.history.replaceState(null, '', '#home');
    });
  });

  window.addEventListener('wheel', (e) => {
    if (mobileDrawer && mobileDrawer.classList.contains('open')) return;

    if (currentStep === 3 && mainHomeFeed) {
      if (mainHomeFeed.scrollTop <= 0 && e.deltaY < -24) {
        goStep(2);
      }
      return;
    }

    if (Math.abs(e.deltaY) < 12) return;
    if (e.deltaY > 0) goStep(currentStep + 1);
    else goStep(currentStep - 1);
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (mobileDrawer && mobileDrawer.classList.contains('open')) return;

    const diffY = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(diffY) < 35) return;

    if (currentStep === 3 && mainHomeFeed) {
      if (mainHomeFeed.scrollTop <= 0 && diffY < 0) {
        goStep(2);
      }
      return;
    }

    if (diffY > 0) goStep(currentStep + 1);
    else goStep(currentStep - 1);
  }, { passive: true });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.step);
      if (!Number.isNaN(target)) goStep(target);
    });
  });

  document.querySelectorAll('[data-scroll-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetEl = document.getElementById(link.dataset.scrollTarget);
      if (targetEl && mainHomeFeed) {
        e.preventDefault();
        if (currentStep !== 3) updateStep(3, false);
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const feedItems = Array.from(document.querySelectorAll('.feed-item'));
  function revealFeedItems() {
    feedItems.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        item.style.transitionDelay = `${idx * 90}ms`;
        item.classList.add('in-view');
      }
    });
  }

  if (mainHomeFeed) {
    mainHomeFeed.addEventListener('scroll', revealFeedItems, { passive: true });
  }

  window.addEventListener('mousemove', (e) => {
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  }, { passive: true });

  updateStep(currentStep, skipIntroOnLoad);
});