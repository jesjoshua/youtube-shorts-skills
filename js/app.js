/* =========================================================
   FACELESS STUDIO AI — App Shell, State, Routing & PWA
   ========================================================= */
(() => {
  'use strict';

  const { icon, esc, toast, openModal, closeModal, getProjectProgress } = FS_UI;

  let state = null;
  let currentRoute = 'dashboard';
  let saveTimer = null;

  const PRIMARY_NAV = ['dashboard', 'ideas', 'script', 'storyboard'];

  function getActiveProject() {
    return state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0];
  }

  function setSaveChip(mode, label) {
    const chip = document.getElementById('save-indicator');
    const txt = document.getElementById('save-text');
    if (!chip || !txt) return;
    chip.className = 'save-chip' + (mode === 'ok' ? '' : ` ${mode}`);
    txt.textContent = label;
  }

  function saveNow() {
    const p = getActiveProject();
    if (p) p.updatedAt = new Date().toISOString();
    const res = FS_STORAGE.saveState(state);
    if (res.ok) {
      setSaveChip('ok', 'Saved');
    } else {
      setSaveChip('error', 'Error');
      toast(res.error || 'Could not save changes', 'error');
    }
    return res;
  }

  function touch() {
    const p = getActiveProject();
    if (p) p.updatedAt = new Date().toISOString();
    setSaveChip('saving', 'Saving…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 260);
  }

  function updateTopbar() {
    const nameEl = document.getElementById('topbar-project-name');
    const p = getActiveProject();
    if (nameEl && p) nameEl.textContent = p.title || 'Untitled Project';
  }

  function renderNav() {
    const p = getActiveProject();
    const progress = getProjectProgress(p);

    // Desktop sidebar
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      const groups = ['Studio', 'Create', 'Produce', 'Finish', 'Manage'];
      sidebar.innerHTML = `
        <div class="sidebar-brand">
          <div class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="5" width="18" height="14" rx="3"></rect>
              <path d="M10 9.5 15 12l-5 2.5v-5Z" fill="currentColor" stroke="none"></path>
            </svg>
          </div>
          <div>
            <div class="sidebar-brand-title">Faceless Studio AI</div>
            <div class="sidebar-brand-sub">Zero-Budget Local</div>
          </div>
        </div>
        ${groups.map((grp) => {
          const items = FS_DATA.MODULES.filter((m) => m.group === grp);
          return `
            <div class="sidebar-group-label">${grp}</div>
            ${items.map((m) => {
              const st = progress.status[m.id];
              return `
                <button type="button" class="nav-link ${currentRoute === m.id ? 'active' : ''}" data-nav="${m.id}">
                  <span class="nav-link-left">${icon(m.icon, 16)}<span>${esc(m.name)}</span></span>
                  ${st ? `<span class="nav-dot ${st === 'done' ? 'done' : st === 'partial' ? 'partial' : ''}" title="${st}"></span>` : ''}
                </button>
              `;
            }).join('')}
          `;
        }).join('')}
      `;
    }

    // Mobile bottom bar (4 primary + More sheet)
    const bnav = document.getElementById('bottom-nav');
    if (bnav) {
      const inMore = !PRIMARY_NAV.includes(currentRoute);
      bnav.innerHTML = `
        ${PRIMARY_NAV.map((id) => {
          const m = FS_DATA.MODULES.find((x) => x.id === id);
          return `
            <button type="button" class="bnav-btn ${currentRoute === id ? 'active' : ''}" data-nav="${id}">
              ${icon(m.icon, 19)}
              <span>${esc(m.short)}</span>
            </button>
          `;
        }).join('')}
        <button type="button" class="bnav-btn ${inMore ? 'active' : ''}" id="btn-open-more">
          ${icon('menu', 19)}
          <span>More</span>
        </button>
      `;
      bnav.querySelector('#btn-open-more').addEventListener('click', openAllModulesDrawer);
    }

    document.querySelectorAll('#sidebar [data-nav], #bottom-nav [data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });
  }

  function openAllModulesDrawer() {
    const p = getActiveProject();
    const progress = getProjectProgress(p);
    openModal({
      title: 'All 11 Studio Modules',
      bodyHtml: `
        <div class="drawer-grid">
          ${FS_DATA.MODULES.map((m) => {
            const st = progress.status[m.id];
            return `
              <button type="button" class="drawer-item ${currentRoute === m.id ? 'active' : ''}" data-drawer-nav="${m.id}">
                ${icon(m.icon, 19)}
                <div style="min-width:0;">
                  <div class="drawer-item-title">${m.num}. ${esc(m.short)}</div>
                  <div class="drawer-item-sub">${st === 'done' ? 'Ready ✓' : st === 'partial' ? 'In progress' : esc(m.group)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `,
      onMount: (panel) => {
        panel.querySelectorAll('[data-drawer-nav]').forEach((btn) => {
          btn.addEventListener('click', () => {
            closeModal();
            navigate(btn.dataset.drawerNav);
          });
        });
      }
    });
  }

  function openProjectSwitcherModal() {
    openModal({
      title: 'Switch Project',
      bodyHtml: `
        <div class="stack mb-3">
          ${state.projects.map((proj) => {
            const pr = getProjectProgress(proj);
            const active = proj.id === state.activeProjectId;
            return `
              <button type="button" class="option-card ${active ? 'selected' : ''}" data-sw="${esc(proj.id)}" style="text-align:left;width:100%;">
                <div class="row-between">
                  <strong style="font-size:14px;">${esc(proj.title)}</strong>
                  <span class="badge ${active ? 'badge-amber' : ''}">${pr.percent}%</span>
                </div>
                <div class="text-xs muted">${proj.format === 'shorts' ? 'Shorts 9:16' : 'Long-form 16:9'} • ${proj.language === 'fil' ? 'Filipino/Taglish' : 'English'} • ${proj.scenes.length} scenes</div>
              </button>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn" id="sw-manage">Open Library</button>
        <button type="button" class="btn btn-primary" id="sw-new">${icon('plus', 15)} New Project</button>
      `,
      onMount: (panel) => {
        panel.querySelectorAll('[data-sw]').forEach((btn) => {
          btn.addEventListener('click', () => {
            closeModal();
            switchProject(btn.dataset.sw);
          });
        });
        panel.querySelector('#sw-manage').addEventListener('click', () => { closeModal(); navigate('library'); });
        panel.querySelector('#sw-new').addEventListener('click', () => { closeModal(); openNewProjectModal(); });
      }
    });
  }

  function openNewProjectModal() {
    openModal({
      title: 'Create New Video Project',
      bodyHtml: `
        <div class="form-grid">
          <label class="field">
            <span class="field-label">Working Title *</span>
            <input type="text" class="input" id="np-title" placeholder="e.g., Why Airplane Windows Have Tiny Holes">
          </label>
          <label class="field">
            <span class="field-label">Topic / Angle</span>
            <input type="text" class="input" id="np-topic" placeholder="Short summary of what the video reveals">
          </label>
          <label class="field">
            <span class="field-label">Niche</span>
            <input type="text" class="input" id="np-niche" placeholder="e.g., Science, History, Tech, Finance">
          </label>
          <div class="form-grid cols-2">
            <label class="field">
              <span class="field-label">Format</span>
              <select class="select" id="np-format">
                <option value="shorts">YouTube Shorts (9:16)</option>
                <option value="long">Long-form (16:9)</option>
              </select>
            </label>
            <label class="field">
              <span class="field-label">Language</span>
              <select class="select" id="np-lang">
                <option value="en">English</option>
                <option value="fil">Filipino / Taglish</option>
              </select>
            </label>
          </div>
          <label class="field">
            <span class="field-label">Target Duration (seconds)</span>
            <input type="number" class="input" id="np-dur" value="45" min="15" max="1200" step="5">
          </label>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn" id="np-cancel">Cancel</button>
        <button type="button" class="btn btn-primary" id="np-create">Create Project</button>
      `,
      onMount: (panel) => {
        const fmt = panel.querySelector('#np-format');
        const dur = panel.querySelector('#np-dur');
        fmt.addEventListener('change', () => { dur.value = fmt.value === 'shorts' ? 45 : 300; });
        panel.querySelector('#np-cancel').addEventListener('click', closeModal);
        panel.querySelector('#np-create').addEventListener('click', () => {
          const title = panel.querySelector('#np-title').value.trim();
          if (!title) { toast('Please enter a project title.', 'error'); return; }
          const format = fmt.value;
          const proj = FS_DATA.createEmptyProject({
            title,
            topic: panel.querySelector('#np-topic').value.trim() || title,
            niche: panel.querySelector('#np-niche').value.trim(),
            format,
            language: panel.querySelector('#np-lang').value,
            duration: Math.max(15, Math.min(1200, Number(dur.value) || (format === 'shorts' ? 45 : 300)))
          });
          proj.script.selectedTitle = title;
          state.projects.unshift(proj);
          state.activeProjectId = proj.id;
          closeModal();
          saveNow();
          updateTopbar();
          toast('Project created!', 'ok');
          navigate('ideas');
        });
      }
    });
  }

  function openQuickExportModal() {
    const p = getActiveProject();
    openModal({
      title: 'Export Production Package',
      bodyHtml: `
        <p class="text-sm muted mb-3">Export <strong>${esc(p.title)}</strong> with all scripts, scenes, visual prompts, audio notes, CapCut guide, thumbnail brief, and YouTube SEO metadata.</p>
        <div class="stack">
          <button type="button" class="btn btn-primary btn-block" id="qe-md">${icon('download', 16)} Download Markdown Package (.md)</button>
          <button type="button" class="btn btn-block" id="qe-txt">${icon('fileText', 16)} Download Plain Text (.txt)</button>
          <button type="button" class="btn btn-soft btn-block" id="qe-guide">${icon('scissors', 16)} Download CapCut Editing Guide (.md)</button>
          <button type="button" class="btn btn-info btn-block" id="qe-json">${icon('folder', 16)} Export Project Backup (.json)</button>
        </div>
      `,
      onMount: (panel) => {
        panel.querySelector('#qe-md').addEventListener('click', () => { FS_EXPORT.exportMarkdownPackage(p); toast('Markdown package downloaded', 'ok'); closeModal(); });
        panel.querySelector('#qe-txt').addEventListener('click', () => { FS_EXPORT.exportTextPackage(p); toast('Plain text package downloaded', 'ok'); closeModal(); });
        panel.querySelector('#qe-guide').addEventListener('click', () => { FS_EXPORT.exportEditingGuide(p, false); toast('CapCut guide downloaded', 'ok'); closeModal(); });
        panel.querySelector('#qe-json').addEventListener('click', () => { FS_EXPORT.exportProjectJson(p); toast('Project JSON exported', 'ok'); closeModal(); });
      }
    });
  }

  function switchProject(projectId) {
    if (!state.projects.some((p) => p.id === projectId)) return;
    state.activeProjectId = projectId;
    saveNow();
    updateTopbar();
    rerender();
    toast('Switched active project', 'info');
  }

  function navigate(routeId) {
    const valid = FS_DATA.MODULES.some((m) => m.id === routeId) ? routeId : 'dashboard';
    currentRoute = valid;
    if (window.location.hash !== `#${valid}`) {
      history.replaceState(null, '', `#${valid}`);
    }
    rerender();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function rerender() {
    const main = document.getElementById('main-content');
    if (!main) return;

    const ctx = {
      state,
      project: getActiveProject(),
      touch,
      saveNow,
      navigate,
      rerender,
      updateTopbar,
      switchProject,
      openNewProjectModal
    };

    try {
      switch (currentRoute) {
        case 'dashboard':  FS_MOD_A.renderDashboard(main, ctx); break;
        case 'ideas':      FS_MOD_A.renderIdeas(main, ctx); break;
        case 'script':     FS_MOD_A.renderScript(main, ctx); break;
        case 'storyboard': FS_MOD_A.renderStoryboard(main, ctx); break;
        case 'visuals':    FS_MOD_A.renderVisuals(main, ctx); break;
        case 'voice':      FS_MOD_B.renderVoice(main, ctx); break;
        case 'sound':      FS_MOD_B.renderSound(main, ctx); break;
        case 'editing':    FS_MOD_B.renderEditing(main, ctx); break;
        case 'thumbnail':  FS_MOD_B.renderThumbnail(main, ctx); break;
        case 'publisher':  FS_MOD_B.renderPublisher(main, ctx); break;
        case 'library':    FS_MOD_B.renderLibrary(main, ctx); break;
        default:           FS_MOD_A.renderDashboard(main, ctx);
      }
    } catch (err) {
      console.error('Render error:', err);
      main.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">${icon('alert', 22)}</div>
          <div class="empty-title">Something went wrong rendering this screen</div>
          <div class="empty-desc">${esc(err && err.message ? err.message : 'Unknown error')}</div>
          <button type="button" class="btn btn-primary btn-sm" id="err-back-home">Back to Dashboard</button>
        </div>
      `;
      main.querySelector('#err-back-home')?.addEventListener('click', () => navigate('dashboard'));
    }

    // Wire in-page navigation links
    main.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    // Keep current workflow pill visible inside horizontal pipeline strip on mobile
    const activePill = main.querySelector('.pipeline-strip .pipe-step.current');
    const strip = main.querySelector('.pipeline-strip');
    if (activePill && strip) {
      strip.scrollLeft = Math.max(0, activePill.offsetLeft - (strip.clientWidth - activePill.clientWidth) / 2);
    }

    updateTopbar();
    renderNav();
  }

  function setupGlobalImport() {
    const inp = document.getElementById('global-json-import');
    if (!inp) return;
    inp.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      inp.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const result = FS_STORAGE.parseImportedJson(text);
        let imported = 0;
        result.projects.forEach((proj) => {
          const exists = state.projects.some((p) => p.id === proj.id);
          if (exists) {
            proj.id = FS_DATA.uid('proj');
            proj.title = `${proj.title} (Imported)`;
          }
          proj.updatedAt = new Date().toISOString();
          state.projects.unshift(proj);
          imported++;
        });
        state.activeProjectId = result.projects[0].id;
        saveNow();
        updateTopbar();
        rerender();
        toast(`Imported ${imported} project(s) successfully`, 'ok');
      } catch (err) {
        toast(err.message || 'Import failed', 'error');
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    const loaded = FS_STORAGE.loadState();
    state = loaded.state;
    if (loaded.error) {
      toast(`Recovered storage: ${loaded.error}`, 'error');
    }

    const hash = (window.location.hash || '').replace('#', '').trim();
    if (hash && FS_DATA.MODULES.some((m) => m.id === hash)) {
      currentRoute = hash;
    }

    document.getElementById('btn-switch-project')?.addEventListener('click', openProjectSwitcherModal);
    document.getElementById('btn-quick-export')?.addEventListener('click', openQuickExportModal);
    setupGlobalImport();

    window.addEventListener('hashchange', () => {
      const h = (window.location.hash || '').replace('#', '').trim();
      if (h && h !== currentRoute && FS_DATA.MODULES.some((m) => m.id === h)) {
        currentRoute = h;
        rerender();
      }
    });

    window.addEventListener('beforeunload', () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveNow();
      }
    });

    rerender();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
