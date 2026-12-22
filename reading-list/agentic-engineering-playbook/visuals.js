/* Progressive-enhancement interactive visualizations for agentic-engineering-playbook.
   No external dependencies, no innerHTML, full fallback when JavaScript is disabled. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initTimeline(root) {
    const filterBtns = Array.from(root.querySelectorAll('[data-era-filter]'));
    const nodes = Array.from(root.querySelectorAll('[data-timeline-node]'));
    const cards = Array.from(root.querySelectorAll('[data-timeline-card]'));
    const prevBtn = root.querySelector('[data-timeline-prev]');
    const nextBtn = root.querySelector('[data-timeline-next]');
    const counter = root.querySelector('[data-timeline-counter]');
    const rail = root.querySelector('.timeline-wrap');
    if (!nodes.length || !cards.length) return;

    let currentEra = 'all';
    let selectedId = nodes[nodes.length - 1].dataset.timelineNode;

    function visibleNodes() {
      return nodes.filter(node => !node.hidden);
    }

    function select(id, scrollIntoView = true) {
      const vis = visibleNodes();
      if (!vis.length) return;
      const target = vis.find(n => n.dataset.timelineNode === id) || vis[0];
      selectedId = target.dataset.timelineNode;

      nodes.forEach(node => {
        const active = node.dataset.timelineNode === selectedId;
        node.setAttribute('aria-selected', active ? 'true' : 'false');
        node.setAttribute('tabindex', active ? '0' : '-1');
      });

      cards.forEach(card => {
        card.hidden = card.dataset.timelineCard !== selectedId;
      });

      const idx = vis.indexOf(target);
      if (counter) counter.textContent = `${idx + 1} / ${vis.length}`;
      if (prevBtn) prevBtn.disabled = idx <= 0;
      if (nextBtn) nextBtn.disabled = idx >= vis.length - 1;

      if (scrollIntoView && rail) {
        const nodeRect = target.getBoundingClientRect();
        const railRect = rail.getBoundingClientRect();
        if (nodeRect.left < railRect.left + 12 || nodeRect.right > railRect.right - 12) {
          const left = target.offsetLeft - rail.clientWidth / 2 + target.offsetWidth / 2;
          rail.scrollTo({ left: Math.max(0, left), behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      }
    }

    function applyFilter(era) {
      currentEra = era;
      filterBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.eraFilter === era ? 'true' : 'false');
      });
      nodes.forEach(node => {
        node.hidden = era !== 'all' && node.dataset.era !== era;
      });
      const vis = visibleNodes();
      const keep = vis.find(n => n.dataset.timelineNode === selectedId);
      select(keep ? selectedId : (vis[0] && vis[0].dataset.timelineNode), true);
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.eraFilter));
    });

    nodes.forEach(node => {
      node.addEventListener('click', () => select(node.dataset.timelineNode, true));
      node.addEventListener('keydown', event => {
        const vis = visibleNodes();
        const idx = vis.indexOf(node);
        if (event.key === 'ArrowRight' && idx < vis.length - 1) {
          event.preventDefault();
          select(vis[idx + 1].dataset.timelineNode, true);
          vis[idx + 1].focus();
        } else if (event.key === 'ArrowLeft' && idx > 0) {
          event.preventDefault();
          select(vis[idx - 1].dataset.timelineNode, true);
          vis[idx - 1].focus();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const vis = visibleNodes();
        const idx = vis.findIndex(n => n.dataset.timelineNode === selectedId);
        if (idx > 0) select(vis[idx - 1].dataset.timelineNode, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const vis = visibleNodes();
        const idx = vis.findIndex(n => n.dataset.timelineNode === selectedId);
        if (idx < vis.length - 1) select(vis[idx + 1].dataset.timelineNode, true);
      });
    }

    root.setAttribute('data-viz-enhanced', 'true');
    applyFilter(currentEra);
  }

  function initTabs(root, tabAttr, panelAttr) {
    const tabs = Array.from(root.querySelectorAll(`[${tabAttr}]`));
    const panels = Array.from(root.querySelectorAll(`[${panelAttr}]`));
    if (!tabs.length || !panels.length) return;

    function activate(key) {
      tabs.forEach(tab => {
        const active = tab.getAttribute(tabAttr) === key;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('data-active', active ? 'true' : 'false');
      });
      panels.forEach(panel => {
        panel.hidden = panel.getAttribute(panelAttr) !== key;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab.getAttribute(tabAttr)));
      tab.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          activate(next.getAttribute(tabAttr));
          next.focus();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          activate(prev.getAttribute(tabAttr));
          prev.focus();
        }
      });
    });

    root.setAttribute('data-viz-enhanced', 'true');
    activate(tabs[0].getAttribute(tabAttr));
  }

  function initPyramid(root) {
    const triggers = Array.from(root.querySelectorAll('[data-pyramid-trigger]'));
    const svgLayers = Array.from(root.querySelectorAll('[data-pyramid-svg]'));
    const panels = Array.from(root.querySelectorAll('[data-pyramid-panel]'));
    if (!svgLayers.length || !panels.length) return;

    const palette = {
      active: { fill: '#5b52ff', stroke: '#4840e0', text: '#ffffff', sub: '#ecf0ff' },
      idle: {
        base: { fill: '#ecf0ff', stroke: '#4840e0', text: '#292a27', sub: '#4840e0' },
        mid: { fill: '#f2f3ef', stroke: '#70757f', text: '#292a27', sub: '#666963' },
        tip: { fill: '#f7f6f2', stroke: '#c9c5b8', text: '#292a27', sub: '#666963' },
      },
    };

    function activate(layer) {
      triggers.forEach(btn => {
        const active = btn.dataset.pyramidTrigger === layer;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('data-active', active ? 'true' : 'false');
      });

      svgLayers.forEach(g => {
        const id = g.dataset.pyramidSvg;
        const active = id === layer;
        g.setAttribute('aria-pressed', active ? 'true' : 'false');
        const colors = active ? palette.active : palette.idle[id];
        const poly = g.querySelector('polygon');
        if (poly && colors) {
          poly.setAttribute('fill', colors.fill);
          poly.setAttribute('stroke', colors.stroke);
          poly.setAttribute('stroke-width', active ? '2' : '1');
        }
        g.querySelectorAll('[data-svg-text="main"]').forEach(el => el.setAttribute('fill', colors.text));
        g.querySelectorAll('[data-svg-text="sub"]').forEach(el => el.setAttribute('fill', colors.sub));
      });

      panels.forEach(panel => {
        panel.hidden = panel.dataset.pyramidPanel !== layer;
      });
    }

    triggers.forEach(btn => {
      btn.addEventListener('click', () => activate(btn.dataset.pyramidTrigger));
    });

    svgLayers.forEach(g => {
      g.addEventListener('click', () => activate(g.dataset.pyramidSvg));
      g.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate(g.dataset.pyramidSvg);
        }
      });
    });

    root.setAttribute('data-viz-enhanced', 'true');
    activate('base');
  }

  function initArchitecture(root) {
    const buttons = Array.from(root.querySelectorAll('[data-arch-mode]'));
    const scenes = Array.from(root.querySelectorAll('[data-arch-scene]'));
    const panels = Array.from(root.querySelectorAll('[data-arch-panel]'));
    if (!buttons.length || !panels.length) return;

    function activate(mode) {
      buttons.forEach(btn => {
        const active = btn.dataset.archMode === mode;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('data-active', active ? 'true' : 'false');
      });
      scenes.forEach(scene => {
        scene.setAttribute('data-visible', scene.dataset.archScene === mode ? 'true' : 'false');
      });
      panels.forEach(panel => {
        panel.hidden = panel.dataset.archPanel !== mode;
      });
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => activate(btn.dataset.archMode));
    });

    root.setAttribute('data-viz-enhanced', 'true');
    activate('bg-factory');
  }

  document.querySelectorAll('[data-viz="timeline"]').forEach(initTimeline);
  document.querySelectorAll('[data-viz="stats"]').forEach(el => initTabs(el, 'data-stat-tab', 'data-stat-panel'));
  document.querySelectorAll('[data-viz="pyramid"]').forEach(initPyramid);
  document.querySelectorAll('[data-viz="architecture"]').forEach(initArchitecture);
})();
