/* =========================================================
   FACELESS STUDIO AI — UI Core Utilities & Icon Set
   Safe HTML escaping, toasts, modals, progress calculation
   ========================================================= */
window.FS_UI = (() => {
  'use strict';

  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
    layout: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
    frame: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 15 5-5 4 4 4-3 7 6"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/>',
    duplicate: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
  };

  function icon(name, size = 18) {
    const path = ICONS[name] || ICONS.fileText;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function beatBadge(beat) {
    const meta = FS_DATA.BEAT_META[beat] || { label: beat || 'Scene', hex: '#9ca3af' };
    return `<span class="beat-pill"><span class="beat-dot" style="background:${meta.hex}"></span>${esc(meta.label)}</span>`;
  }

  function toast(message, type = 'ok') {
    const host = document.getElementById('toast-container');
    if (!host) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check', 16)}<span>${esc(message)}</span>`;
    host.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
      setTimeout(() => el.remove(), 200);
    }, 2600);
  }

  async function copyWithToast(text, label = 'Copied to clipboard') {
    const ok = await FS_EXPORT.copyText(text);
    if (ok) toast(label, 'ok');
    else toast('Copy blocked by browser — select text manually.', 'error');
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openModal({ title, bodyHtml, footerHtml = '', onMount = null }) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-panel" id="modal-panel">
          <div class="sheet-handle"></div>
          <div class="row-between mb-3">
            <h2 style="font-size:18px;font-weight:800;letter-spacing:-0.02em;">${esc(title)}</h2>
            <button type="button" class="btn btn-icon-sm btn-ghost" id="modal-close-btn" aria-label="Close modal">${icon('close', 18)}</button>
          </div>
          <div id="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="row-wrap mt-3" style="justify-content:flex-end;">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    document.body.style.overflow = 'hidden';

    const backdrop = document.getElementById('modal-backdrop');
    const closeBtn = document.getElementById('modal-close-btn');
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    if (typeof onMount === 'function') onMount(document.getElementById('modal-panel'));
  }

  function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    openModal({
      title,
      bodyHtml: `<p class="text-sm muted">${esc(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn" id="confirm-cancel">Cancel</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${esc(confirmLabel)}</button>
      `,
      onMount: (panel) => {
        panel.querySelector('#confirm-cancel').addEventListener('click', closeModal);
        panel.querySelector('#confirm-ok').addEventListener('click', () => {
          closeModal();
          onConfirm();
        });
      }
    });
  }

  /* Compute module completion status for Dashboard, Sidebar & Pipeline */
  function getProjectProgress(project) {
    if (!project) return { percent: 0, doneCount: 0, total: 9, status: {} };

    const ideasDone = (project.ideas.saved || []).length > 0;
    const ideasPartial = !ideasDone && Boolean((project.topic || '').trim() || (project.ideas.generated || []).length > 0);

    const scriptDone = FS_GEN.estimateWords(project.script.fullText) >= 20;
    const scriptPartial = !scriptDone && (FS_GEN.estimateWords(project.script.fullText) > 0 || (project.script.hooks || []).length > 0);

    const boardDone = (project.scenes || []).length >= 2;
    const boardPartial = (project.scenes || []).length === 1;

    const visualsDone = boardDone && Boolean((project.consistency.styleId || '') && (project.consistency.character || ''));
    const visualsPartial = !visualsDone && (project.visuals.referenceAssets || []).length > 0;

    const recordedChunks = Object.values(project.voice.chunkStatus || {}).filter(Boolean).length;
    const voiceDone = (project.voice.audioAssets || []).length > 0 || (boardDone && recordedChunks >= project.scenes.length);
    const voicePartial = !voiceDone && (recordedChunks > 0 || Boolean(project.voice.style));

    const soundDone = Object.keys(project.sound.sceneAudio || {}).length > 0 || (project.sound.assets || []).length > 0;
    const soundPartial = !soundDone && Boolean(project.sound.selectedMusicMoodId);

    const editingDone = boardDone && Boolean(project.editing.captionStyleId);
    const editingPartial = !editingDone && boardPartial;

    const thumbDone = Boolean((project.thumbnail.overlayText || '').trim()) && (project.thumbnail.concepts || []).length > 0;
    const thumbPartial = !thumbDone && (Boolean((project.thumbnail.overlayText || '').trim()) || (project.thumbnail.concepts || []).length > 0);

    const checkDoneCount = (project.publisher.checklist || []).filter((c) => c.done).length;
    const pubDone = Boolean((project.publisher.description || '').trim()) && Boolean((project.publisher.selectedTitle || '').trim()) && checkDoneCount >= 4;
    const pubPartial = !pubDone && (Boolean((project.publisher.description || '').trim()) || checkDoneCount > 0);

    const status = {
      ideas: ideasDone ? 'done' : ideasPartial ? 'partial' : 'empty',
      script: scriptDone ? 'done' : scriptPartial ? 'partial' : 'empty',
      storyboard: boardDone ? 'done' : boardPartial ? 'partial' : 'empty',
      visuals: visualsDone ? 'done' : visualsPartial ? 'partial' : 'empty',
      voice: voiceDone ? 'done' : voicePartial ? 'partial' : 'empty',
      sound: soundDone ? 'done' : soundPartial ? 'partial' : 'empty',
      editing: editingDone ? 'done' : editingPartial ? 'partial' : 'empty',
      thumbnail: thumbDone ? 'done' : thumbPartial ? 'partial' : 'empty',
      publisher: pubDone ? 'done' : pubPartial ? 'partial' : 'empty'
    };

    const keys = Object.keys(status);
    const doneCount = keys.filter((k) => status[k] === 'done').length;
    const percent = Math.round((doneCount / keys.length) * 100);
    return { percent, doneCount, total: keys.length, status };
  }

  function statusBadge(st) {
    if (st === 'done') return '<span class="badge badge-ok">Ready</span>';
    if (st === 'partial') return '<span class="badge badge-amber">In Progress</span>';
    return '<span class="badge">Empty</span>';
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function viewHeader({ kicker, title, subtitle, actionsHtml = '' }) {
    return `
      <div class="view-header">
        <div class="view-header-top">
          <div>
            <div class="view-kicker">${esc(kicker)}</div>
            <h1 class="view-title">${esc(title)}</h1>
            ${subtitle ? `<p class="view-subtitle">${esc(subtitle)}</p>` : ''}
          </div>
          ${actionsHtml ? `<div class="row-wrap">${actionsHtml}</div>` : ''}
        </div>
      </div>
    `;
  }

  function pipelineStrip(currentId, progress) {
    const steps = FS_DATA.MODULES.filter((m) => m.id !== 'dashboard' && m.id !== 'library');
    return `
      <div class="pipeline-strip mb-3" aria-label="Production workflow steps">
        ${steps.map((m) => {
          const st = progress.status[m.id] || 'empty';
          const cls = m.id === currentId ? 'current' : st === 'done' ? 'done' : '';
          return `<button type="button" class="pipe-step ${cls}" data-nav="${m.id}">${m.num - 1}. ${esc(m.short)}${st === 'done' && m.id !== currentId ? ' ✓' : ''}</button>`;
        }).join('')}
      </div>
    `;
  }

  return {
    icon,
    esc,
    beatBadge,
    toast,
    copyWithToast,
    openModal,
    closeModal,
    confirmDialog,
    getProjectProgress,
    statusBadge,
    formatBytes,
    viewHeader,
    pipelineStrip
  };
})();
