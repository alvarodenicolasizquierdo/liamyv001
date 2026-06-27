/* ─────────────────────────────────────────────────────────────
   Liamy guided demo · engine
   - LiamyTour.start(steps, opts)
   - Spotlights an element + floats a popover · arrow auto-placed
   - Skip persists in localStorage so the tour doesn't nag
   - Cross-page continuation via ?tour=patient|doctor URL param
   - "Guide me" pill auto-mounted on any page that loads this script
   ───────────────────────────────────────────────────────────── */

(function () {
  'use strict';

  const NS = 'liamy.tour';
  const LS_SKIPPED = (id) => `${NS}.skipped.${id}`;
  const LS_DONE    = (id) => `${NS}.done.${id}`;

  /** A step is:
   *  {
   *    selector: '.face',           // element to spotlight (CSS selector or () => Element)
   *    title: 'Meet Liamy',
   *    body:  'She listens first…',
   *    placement: 'bottom' | 'top' | 'left' | 'right' | 'auto' (default 'auto')
   *    padding: 12,                 // optional spotlight padding
   *    onEnter: () => {}            // optional side-effect before showing the step
   *  }
   */

  const Tour = {
    steps: [],
    opts: {},
    current: 0,
    _els: null,
    _resizeBound: null,

    start(steps, opts = {}) {
      this.steps = (steps || []).filter(s => s);
      this.opts = opts;
      this.current = 0;
      if (!this.steps.length) return;
      this._build();
      this._show();
      this._resizeBound = () => this._position();
      window.addEventListener('resize', this._resizeBound);
      window.addEventListener('scroll', this._resizeBound, { passive: true });
    },

    next() {
      if (this.current >= this.steps.length - 1) return this.done();
      this.current++;
      this._show();
    },

    prev() {
      if (this.current === 0) return;
      this.current--;
      this._show();
    },

    done() {
      const id = this.opts.id || 'tour';
      try { localStorage.setItem(LS_DONE(id), Date.now()); } catch (e) {}
      this._cleanup();
      if (typeof this.opts.onDone === 'function') this.opts.onDone();
    },

    skip() {
      const id = this.opts.id || 'tour';
      try { localStorage.setItem(LS_SKIPPED(id), Date.now()); } catch (e) {}
      this._cleanup();
      if (typeof this.opts.onSkip === 'function') this.opts.onSkip();
    },

    wasCompleted(id) {
      try { return !!(localStorage.getItem(LS_DONE(id)) || localStorage.getItem(LS_SKIPPED(id))); }
      catch (e) { return false; }
    },

    _build() {
      // Scrim
      const scrim = document.createElement('div');
      scrim.className = 'tour-scrim';
      scrim.addEventListener('click', () => this.skip());
      // Spotlight
      const spotlight = document.createElement('div');
      spotlight.className = 'tour-spotlight';
      // Popover
      const popover = document.createElement('div');
      popover.className = 'tour-popover';
      popover.setAttribute('data-arrow', 'bottom');
      popover.innerHTML = `
        <div class="tp-counter"><span class="tp-counter-text"></span></div>
        <div class="tp-progress"></div>
        <h4 class="tp-title"></h4>
        <p class="tp-body"></p>
        <div class="tp-actions">
          <button type="button" class="tp-skip">Skip tour</button>
          <div class="tp-nav">
            <button type="button" class="tp-btn tp-back">← Back</button>
            <button type="button" class="tp-btn primary tp-next">Next →</button>
          </div>
        </div>
      `;
      popover.querySelector('.tp-skip').addEventListener('click', (e) => { e.stopPropagation(); this.skip(); });
      popover.querySelector('.tp-back').addEventListener('click', (e) => { e.stopPropagation(); this.prev(); });
      popover.querySelector('.tp-next').addEventListener('click', (e) => { e.stopPropagation(); this.next(); });

      document.body.appendChild(scrim);
      document.body.appendChild(spotlight);
      document.body.appendChild(popover);

      this._els = { scrim, spotlight, popover,
        title: popover.querySelector('.tp-title'),
        body:  popover.querySelector('.tp-body'),
        counterText: popover.querySelector('.tp-counter-text'),
        progress: popover.querySelector('.tp-progress'),
        back: popover.querySelector('.tp-back'),
        next: popover.querySelector('.tp-next'),
      };
      // requestAnimationFrame so the transition fires
      requestAnimationFrame(() => {
        scrim.setAttribute('data-on', 'true');
        popover.setAttribute('data-on', 'true');
      });
    },

    _show() {
      const step = this.steps[this.current];
      if (!step) return;
      if (typeof step.onEnter === 'function') {
        try { step.onEnter(); } catch (e) { console.warn('[tour onEnter]', e); }
      }
      const els = this._els;
      els.title.innerHTML = step.title || '';
      els.body.innerHTML = step.body || '';
      els.counterText.textContent = `${this.current + 1} of ${this.steps.length}`;

      // Progress dots
      els.progress.innerHTML = this.steps.map((_, i) => {
        const cls = i === this.current ? 'is-active' : (i < this.current ? 'is-done' : '');
        return `<span class="tp-dot ${cls}"></span>`;
      }).join('');

      els.back.disabled = this.current === 0;
      els.next.textContent = this.current === this.steps.length - 1
        ? (this.opts.doneLabel || 'Done →')
        : 'Next →';

      // Bring target into view FIRST, then position spotlight + popover
      // (otherwise the spotlight ends up below the fold on long pages).
      const target = typeof step.selector === 'function'
        ? step.selector() : document.querySelector(step.selector);
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        // Wait a tick for scroll, then position
        setTimeout(() => this._position(), 350);
      } else {
        this._position();
      }
    },

    _position() {
      const step = this.steps[this.current];
      if (!step || !this._els) return;
      const target = typeof step.selector === 'function'
        ? step.selector()
        : document.querySelector(step.selector);

      const { scrim, spotlight, popover } = this._els;
      if (!target) {
        // Fallback: center popover, hide spotlight
        spotlight.style.cssText = 'display:none;';
        popover.setAttribute('data-arrow', 'none');
        const cx = window.innerWidth / 2 - popover.offsetWidth / 2;
        const cy = window.innerHeight / 2 - popover.offsetHeight / 2;
        popover.style.left = `${cx}px`;
        popover.style.top  = `${cy}px`;
        return;
      }
      spotlight.style.display = '';

      const rect = target.getBoundingClientRect();
      const pad = step.padding != null ? step.padding : 12;
      const top  = window.scrollY + rect.top  - pad;
      const left = window.scrollX + rect.left - pad;
      const w = rect.width + pad * 2;
      const h = rect.height + pad * 2;

      spotlight.style.top    = `${top}px`;
      spotlight.style.left   = `${left}px`;
      spotlight.style.width  = `${w}px`;
      spotlight.style.height = `${h}px`;

      // Decide placement
      const popW = popover.offsetWidth || 340;
      const popH = popover.offsetHeight || 240;
      const margin = 16;

      let placement = step.placement || 'auto';
      if (placement === 'auto') {
        // Prefer below; if not enough room, above; then right; then left
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        const spaceRight = window.innerWidth - rect.right;
        const spaceLeft  = rect.left;
        if (spaceBelow >= popH + margin) placement = 'bottom';
        else if (spaceAbove >= popH + margin) placement = 'top';
        else if (spaceRight >= popW + margin) placement = 'right';
        else if (spaceLeft  >= popW + margin) placement = 'left';
        else placement = 'bottom';
      }

      let pTop, pLeft;
      if (placement === 'bottom') {
        pTop  = window.scrollY + rect.bottom + margin;
        pLeft = window.scrollX + rect.left;
        popover.setAttribute('data-arrow', 'top');
      } else if (placement === 'top') {
        pTop  = window.scrollY + rect.top - popH - margin;
        pLeft = window.scrollX + rect.left;
        popover.setAttribute('data-arrow', 'bottom');
      } else if (placement === 'right') {
        pTop  = window.scrollY + rect.top;
        pLeft = window.scrollX + rect.right + margin;
        popover.setAttribute('data-arrow', 'left');
      } else if (placement === 'left') {
        pTop  = window.scrollY + rect.top;
        pLeft = window.scrollX + rect.left - popW - margin;
        popover.setAttribute('data-arrow', 'right');
      }

      // Clamp inside viewport
      const minLeft = window.scrollX + 12;
      const maxLeft = window.scrollX + window.innerWidth - popW - 12;
      pLeft = Math.max(minLeft, Math.min(maxLeft, pLeft));
      const minTop = window.scrollY + 12;
      const maxTop = window.scrollY + Math.max(0, document.documentElement.scrollHeight - popH - 12);
      pTop = Math.max(minTop, Math.min(maxTop, pTop));

      popover.style.top  = `${pTop}px`;
      popover.style.left = `${pLeft}px`;

      // Bring the target into view if needed
      if (rect.top < 80 || rect.bottom > window.innerHeight - 80) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },

    _cleanup() {
      if (!this._els) return;
      const { scrim, spotlight, popover } = this._els;
      scrim.setAttribute('data-on', 'false');
      popover.setAttribute('data-on', 'false');
      setTimeout(() => {
        if (scrim.parentNode) scrim.parentNode.removeChild(scrim);
        if (spotlight.parentNode) spotlight.parentNode.removeChild(spotlight);
        if (popover.parentNode) popover.parentNode.removeChild(popover);
      }, 400);
      this._els = null;
      if (this._resizeBound) {
        window.removeEventListener('resize', this._resizeBound);
        window.removeEventListener('scroll', this._resizeBound);
        this._resizeBound = null;
      }
    },
  };

  // ──────── "Guide me" pill — auto-mount ────────
  function mountGuideMe() {
    if (document.querySelector('.guide-me')) return;
    const btn = document.createElement('button');
    btn.className = 'guide-me';
    btn.type = 'button';
    btn.innerHTML = `
      <span class="gm-dot"></span>
      <span class="gm-text">Guide me</span>
    `;
    btn.addEventListener('click', () => {
      const ev = new CustomEvent('liamy-guide-me');
      window.dispatchEvent(ev);
    });
    document.body.appendChild(btn);
  }

  // Expose globally
  window.LiamyTour = Tour;

  // Helper for reading the ?tour=... param
  window.LiamyTourParam = function () {
    try { return new URLSearchParams(location.search).get('tour'); } catch (e) { return null; }
  };

  // Auto-mount guide pill on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountGuideMe);
  } else {
    mountGuideMe();
  }
})();
