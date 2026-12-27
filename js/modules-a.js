/* =========================================================
   FACELESS STUDIO AI — Modules 1 to 5
   Dashboard, Idea Lab, Script Studio, Storyboard, Visuals
   ========================================================= */
window.FS_MOD_A = (() => {
  'use strict';

  const { icon, esc, beatBadge, toast, copyWithToast, getProjectProgress, statusBadge, viewHeader, pipelineStrip, openModal, closeModal, confirmDialog, formatBytes } = FS_UI;

  // In-memory blob URL cache for reference image previews
  const refUrlCache = new Map();

  function revokeRefUrl(id) {
    if (refUrlCache.has(id)) {
      URL.revokeObjectURL(refUrlCache.get(id));
      refUrlCache.delete(id);
    }
  }

  async function compressImageToBlob(file, maxSide = 960, quality = 0.8) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => resolve(blob || file), 'image/jpeg', quality);
        };
        img.onerror = () => resolve(file);
        img.src = reader.result;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }

  /* =========================================================
     MODULE 1: DASHBOARD
     ========================================================= */
  function renderDashboard(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const recent = [...ctx.state.projects]
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      .slice(0, 4);
    const totalDur = (p.scenes || []).reduce((sum, s) => sum + (Number(s.duration) || 0), 0);
    const words = FS_GEN.estimateWords(p.script.fullText);

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 1 • Studio Home',
        title: 'Faceless Studio AI',
        subtitle: 'Zero-budget, local-first YouTube production studio built for Android phones. Everything auto-saves in your browser.',
        actionsHtml: `<button type="button" class="btn btn-primary" id="dash-new-proj">${icon('plus', 17)} New Project</button>`
      })}

      <section class="hero-card mb-3">
        <div class="row-between mb-2">
          <div class="row-wrap">
            <span class="badge badge-amber">${p.format === 'shorts' ? 'Shorts 9:16' : 'Long-form 16:9'}</span>
            <span class="badge">${p.language === 'fil' ? 'Filipino / Taglish' : 'English'}</span>
            <span class="badge">Target ${esc(p.duration)}s</span>
          </div>
          <span class="mono text-sm" style="font-weight:700;color:var(--accent-hover);">${progress.percent}%</span>
        </div>
        <h2 style="font-size:20px;font-weight:800;letter-spacing:-0.02em;line-height:1.2;">${esc(p.title)}</h2>
        <p class="text-sm muted mt-1">${esc(p.topic || p.niche || 'Add a topic in Idea Lab or jump straight into Script Studio.')}</p>

        <div class="progress-track mt-3" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width:${progress.percent}%"></div>
        </div>
        <div class="row-between mt-1">
          <span class="text-xs muted">${progress.doneCount} of ${progress.total} production steps ready</span>
          <span class="text-xs muted">${words} words • ${(p.scenes || []).length} scenes • ${FS_GEN.formatTimecode(totalDur)}</span>
        </div>

        <div class="row-wrap mt-3">
          <button type="button" class="btn btn-primary btn-sm" data-nav="ideas">${icon('lightbulb', 15)} Open Idea Lab</button>
          <button type="button" class="btn btn-soft btn-sm" data-nav="script">${icon('fileText', 15)} Script Studio</button>
          <button type="button" class="btn btn-sm" id="dash-export-md">${icon('download', 15)} Export .md Package</button>
        </div>
      </section>

      <div class="notice mb-3">
        ${icon('info', 17)}
        <div>
          <strong>Honest Zero-Budget Mode:</strong> All planning, template generation, storyboarding, prompt building, timeline editing, SEO checklists, and exports work <strong>100% locally offline</strong>. Image/video generation, AI voice synthesis, and final video rendering use free external tools (Canva, Pexels, Pixabay, CapCut, TTSMaker, Edge Read Aloud) — we label those clearly in each studio.
        </div>
      </div>

      <section class="mb-3">
        <div class="section-head">
          <h3 class="section-title">Quick Access — All 11 Modules</h3>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="library">Manage Library ${icon('arrowRight', 14)}</button>
        </div>
        <div class="grid-modules">
          ${FS_DATA.MODULES.filter((m) => m.id !== 'dashboard').map((m) => {
            const st = progress.status[m.id];
            return `
              <button type="button" class="mod-tile" data-nav="${m.id}">
                <div class="mod-tile-top">
                  <div class="mod-icon">${icon(m.icon, 17)}</div>
                  ${st ? statusBadge(st) : '<span class="badge">Tools</span>'}
                </div>
                <div>
                  <div class="mod-name">${m.num}. ${esc(m.name)}</div>
                  <div class="mod-meta">${esc(m.desc)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <h3 class="section-title">Recent Projects</h3>
          <span class="text-xs muted">${ctx.state.projects.length} total saved locally</span>
        </div>
        <div class="grid-2">
          ${recent.map((proj) => {
            const pr = getProjectProgress(proj);
            const active = proj.id === p.id;
            return `
              <div class="sub-item">
                <div class="row-between">
                  <span class="badge ${active ? 'badge-amber' : ''}">${active ? 'Active' : (proj.format === 'shorts' ? 'Shorts' : 'Long')}</span>
                  <span class="mono text-xs muted">${pr.percent}%</span>
                </div>
                <div style="font-weight:700;font-size:14px;margin-top:6px;">${esc(proj.title)}</div>
                <div class="text-xs muted mt-1">${esc(proj.niche || proj.topic || 'No niche set')}</div>
                <div class="progress-track mt-2" style="height:5px;"><div class="progress-fill" style="width:${pr.percent}%"></div></div>
                <div class="row-between mt-2">
                  <span class="text-xs muted">${proj.scenes.length} scenes</span>
                  <button type="button" class="btn btn-sm ${active ? 'btn-soft' : ''}" data-switch-proj="${esc(proj.id)}">${active ? 'Continue' : 'Open'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    el.querySelector('#dash-new-proj').addEventListener('click', () => ctx.openNewProjectModal());
    el.querySelector('#dash-export-md').addEventListener('click', () => {
      FS_EXPORT.exportMarkdownPackage(p);
      toast('Production package (.md) downloaded', 'ok');
    });
    el.querySelectorAll('[data-switch-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.switchProject(btn.dataset.switchProj);
        if (btn.textContent === 'Continue') ctx.navigate('script');
      });
    });
  }

  /* =========================================================
     MODULE 2: IDEA LAB
     ========================================================= */
  function renderIdeas(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const vars = {
      topic: p.topic || p.title,
      audience: p.audience,
      format: p.format === 'shorts' ? 'YouTube Shorts' : 'Long-form Video',
      duration: p.duration,
      language: p.language === 'fil' ? 'Filipino / Taglish' : 'English',
      tone: p.tone,
      targetWords: FS_GEN.targetWordRange(p.duration, p.language).ideal,
      script: p.script.fullText || '[Paste draft script here]',
      aspectRatio: p.visuals.aspectRatio,
      visualStyle: (FS_DATA.VISUAL_STYLES.find((s) => s.id === p.consistency.styleId) || {}).label || 'Cinematic',
      character: p.consistency.character
    };

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 2 • Concept Development',
        title: 'Idea Lab',
        subtitle: 'Shape your topic, format, and audience. Generate structured Dopamine Loop concepts locally or copy filled prompts for any free AI chat.'
      })}
      ${pipelineStrip('ideas', progress)}

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Brief & Target Setup</h2>
          <span class="badge badge-ok">Local Tool</span>
        </div>
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Topic / Core Question</span>
            <input type="text" class="input" id="idea-topic" value="${esc(p.topic)}" placeholder="e.g., Why phone batteries drain faster in heat">
          </label>
          <label class="field">
            <span class="field-label">Niche / Category</span>
            <input type="text" class="input" id="idea-niche" value="${esc(p.niche)}" placeholder="e.g., Everyday Science, PH History, Tech Tips">
          </label>
          <label class="field">
            <span class="field-label">Target Audience</span>
            <input type="text" class="input" id="idea-audience" value="${esc(p.audience)}" placeholder="e.g., Filipino Android users 18–34">
          </label>
          <label class="field">
            <span class="field-label">Language</span>
            <select class="select" id="idea-lang">
              <option value="en" ${p.language === 'en' ? 'selected' : ''}>English (Natural Spoken)</option>
              <option value="fil" ${p.language === 'fil' ? 'selected' : ''}>Filipino / Taglish</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Format</span>
            <select class="select" id="idea-format">
              <option value="shorts" ${p.format === 'shorts' ? 'selected' : ''}>YouTube Shorts (9:16)</option>
              <option value="long" ${p.format === 'long' ? 'selected' : ''}>Long-form Video (16:9)</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Target Duration <span class="mono" id="idea-dur-lbl">${p.duration}s</span></span>
            <div class="range-wrap">
              <input type="range" id="idea-dur" min="${p.format === 'shorts' ? 15 : 120}" max="${p.format === 'shorts' ? 180 : 900}" step="${p.format === 'shorts' ? 5 : 30}" value="${p.duration}">
            </div>
          </label>
        </div>

        <div class="row-wrap mt-3">
          <button type="button" class="btn btn-primary" id="btn-gen-ideas">${icon('sparkles', 16)} Generate 5 Local Ideas</button>
          <button type="button" class="btn btn-soft" id="btn-add-custom-idea">${icon('plus', 16)} Add Custom Idea</button>
        </div>
        <p class="text-xs muted mt-2">Local Template Engine: builds structured angle frameworks offline without any API key or paid service.</p>
      </section>

      ${p.ideas.generated.length ? `
        <section class="card mb-3">
          <div class="section-head">
            <h2 class="section-title">Generated Angles (${p.ideas.generated.length})</h2>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-clear-gen">Clear list</button>
          </div>
          <div class="stack">
            ${p.ideas.generated.map((idea) => `
              <div class="option-card">
                <div class="row-between">
                  <span class="badge badge-info">${esc(idea.angle)}</span>
                  <div class="row">
                    <button type="button" class="btn btn-sm btn-soft" data-save-idea="${esc(idea.id)}">Save</button>
                    <button type="button" class="btn btn-sm btn-primary" data-use-idea="${esc(idea.id)}" data-src="generated">Use in Script →</button>
                  </div>
                </div>
                <div style="font-weight:700;font-size:15px;">${esc(idea.title)}</div>
                <div class="text-sm muted"><strong>Stakes:</strong> ${esc(idea.stakes)}</div>
                <div class="text-sm muted"><strong>Big Question:</strong> ${esc(idea.bigQuestion)}</div>
                <div class="text-sm muted"><strong>Twist:</strong> ${esc(idea.twist)}</div>
                <div class="text-sm muted"><strong>Payoff:</strong> ${esc(idea.payoff)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Saved Idea Bank (${p.ideas.saved.length})</h2>
        </div>
        ${p.ideas.saved.length ? `
          <div class="stack">
            ${p.ideas.saved.map((idea) => `
              <div class="option-card ${p.ideas.selectedIdeaId === idea.id ? 'selected' : ''}">
                <div class="row-between">
                  <span class="badge badge-amber">${p.ideas.selectedIdeaId === idea.id ? 'Selected Concept' : esc(idea.angle || 'Saved')}</span>
                  <div class="row">
                    <button type="button" class="btn btn-sm btn-primary" data-use-idea="${esc(idea.id)}" data-src="saved">Send to Script →</button>
                    <button type="button" class="btn btn-icon-sm btn-danger" data-del-idea="${esc(idea.id)}" aria-label="Delete idea">${icon('trash', 15)}</button>
                  </div>
                </div>
                <div style="font-weight:700;font-size:15px;">${esc(idea.title)}</div>
                <div class="text-sm muted"><strong>Stakes:</strong> ${esc(idea.stakes || '—')}</div>
                <div class="text-sm muted"><strong>Big Question:</strong> ${esc(idea.bigQuestion || '—')}</div>
                <div class="text-sm muted"><strong>Twist / Head Fake:</strong> ${esc(idea.twist || '—')}</div>
                <div class="text-sm muted"><strong>Payoff:</strong> ${esc(idea.payoff || '—')}</div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-icon">${icon('lightbulb', 22)}</div>
            <div class="empty-title">No saved ideas yet</div>
            <div class="empty-desc">Enter your topic above and tap “Generate 5 Local Ideas”, or add your own concept.</div>
          </div>
        `}
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Reusable Prompt Templates</h2>
          <span class="badge">Free External AI Chats</span>
        </div>
        <p class="text-xs muted mb-2">Tap copy, then paste into ChatGPT, Gemini, or Claude free tier on your phone browser for deeper brainstorming.</p>
        <div class="stack">
          ${FS_DATA.FREE_PROMPT_TEMPLATES.map((tpl) => {
            const filled = FS_GEN.fillTemplate(tpl.body, vars);
            return `
              <div class="sub-item">
                <div class="row-between mb-1">
                  <div>
                    <span class="badge mb-1">${esc(tpl.category)}</span>
                    <div style="font-weight:700;font-size:14px;">${esc(tpl.title)}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-info" data-copy-tpl="${esc(tpl.id)}">${icon('copy', 14)} Copy Prompt</button>
                </div>
                <pre class="prompt-box" style="max-height:140px;">${esc(filled)}</pre>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    el.querySelector('#idea-topic').addEventListener('input', (e) => { p.topic = e.target.value; ctx.touch(); });
    el.querySelector('#idea-niche').addEventListener('input', (e) => { p.niche = e.target.value; ctx.touch(); });
    el.querySelector('#idea-audience').addEventListener('input', (e) => { p.audience = e.target.value; ctx.touch(); });
    el.querySelector('#idea-lang').addEventListener('change', (e) => {
      p.language = e.target.value;
      p.voice.targetWpm = p.language === 'fil' ? 135 : 150;
      ctx.touch();
      ctx.rerender();
    });
    el.querySelector('#idea-format').addEventListener('change', (e) => {
      p.format = e.target.value;
      p.duration = p.format === 'shorts' ? Math.min(180, Math.max(15, p.duration > 180 ? 45 : p.duration)) : Math.max(120, p.duration < 120 ? 300 : p.duration);
      p.visuals.aspectRatio = p.format === 'shorts' ? '9:16' : '16:9';
      p.thumbnail.ratio = p.visuals.aspectRatio;
      p.editing.capcutPreset = p.format === 'shorts' ? '1080×1920 • 30fps • 9:16' : '1920×1080 • 30fps • 16:9';
      ctx.touch();
      ctx.rerender();
    });
    const durInput = el.querySelector('#idea-dur');
    const durLbl = el.querySelector('#idea-dur-lbl');
    durInput.addEventListener('input', () => {
      p.duration = Number(durInput.value);
      durLbl.textContent = p.duration >= 120 ? `${FS_GEN.formatTimecode(p.duration)} (${p.duration}s)` : `${p.duration}s`;
      ctx.touch();
    });

    el.querySelector('#btn-gen-ideas').addEventListener('click', () => {
      if (!p.topic.trim()) {
        toast('Enter a topic first for sharper ideas — using starter template.', 'info');
      }
      p.ideas.generated = FS_GEN.generateIdeas(p);
      ctx.touch();
      ctx.rerender();
      toast('Generated 5 structured video concepts', 'ok');
    });

    el.querySelector('#btn-clear-gen')?.addEventListener('click', () => {
      p.ideas.generated = [];
      ctx.touch();
      ctx.rerender();
    });

    el.querySelector('#btn-add-custom-idea').addEventListener('click', () => {
      openModal({
        title: 'Add Custom Video Idea',
        bodyHtml: `
          <div class="form-grid">
            <label class="field"><span class="field-label">Idea Title *</span><input type="text" class="input" id="ci-title" placeholder="Working title"></label>
            <label class="field"><span class="field-label">Stakes</span><textarea class="textarea" id="ci-stakes" style="min-height:70px" placeholder="Why should viewers care right now?"></textarea></label>
            <label class="field"><span class="field-label">Big Question</span><input type="text" class="input" id="ci-q" placeholder="The central unanswered question"></label>
            <label class="field"><span class="field-label">Twist / Head Fake</span><input type="text" class="input" id="ci-twist" placeholder="Surprising but truthful angle"></label>
            <label class="field"><span class="field-label">Payoff</span><input type="text" class="input" id="ci-payoff" placeholder="Clear ending resolution"></label>
          </div>
        `,
        footerHtml: `<button type="button" class="btn" id="ci-cancel">Cancel</button><button type="button" class="btn btn-primary" id="ci-save">Save Idea</button>`,
        onMount: (panel) => {
          panel.querySelector('#ci-cancel').addEventListener('click', closeModal);
          panel.querySelector('#ci-save').addEventListener('click', () => {
            const title = panel.querySelector('#ci-title').value.trim();
            if (!title) { toast('Please enter an idea title.', 'error'); return; }
            p.ideas.saved.unshift({
              id: FS_DATA.uid('idea'),
              title,
              angle: 'Custom Idea',
              stakes: panel.querySelector('#ci-stakes').value.trim(),
              bigQuestion: panel.querySelector('#ci-q').value.trim(),
              twist: panel.querySelector('#ci-twist').value.trim(),
              payoff: panel.querySelector('#ci-payoff').value.trim(),
              createdAt: new Date().toISOString()
            });
            closeModal();
            ctx.touch();
            ctx.rerender();
            toast('Idea saved to Idea Bank', 'ok');
          });
        }
      });
    });

    el.querySelectorAll('[data-save-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idea = p.ideas.generated.find((i) => i.id === btn.dataset.saveIdea);
        if (!idea) return;
        if (p.ideas.saved.some((s) => s.title === idea.title)) {
          toast('That idea is already in your saved bank.', 'info');
          return;
        }
        p.ideas.saved.unshift({ ...idea, createdAt: new Date().toISOString() });
        ctx.touch();
        ctx.rerender();
        toast('Saved to Idea Bank', 'ok');
      });
    });

    el.querySelectorAll('[data-del-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.ideas.saved = p.ideas.saved.filter((i) => i.id !== btn.dataset.delIdea);
        if (p.ideas.selectedIdeaId === btn.dataset.delIdea) p.ideas.selectedIdeaId = null;
        ctx.touch();
        ctx.rerender();
        toast('Idea removed', 'info');
      });
    });

    el.querySelectorAll('[data-use-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = btn.dataset.src === 'saved' ? p.ideas.saved : p.ideas.generated;
        const idea = list.find((i) => i.id === btn.dataset.useIdea);
        if (!idea) return;
        if (btn.dataset.src === 'generated' && !p.ideas.saved.some((s) => s.title === idea.title)) {
          p.ideas.saved.unshift({ ...idea, createdAt: new Date().toISOString() });
        }
        p.ideas.selectedIdeaId = idea.id;
        p.title = idea.title;
        p.script.selectedTitle = idea.title;
        p.topic = p.topic || idea.title;
        if (!p.script.fullText.trim()) {
          const draft = FS_GEN.generateScriptDraft(p);
          p.script.titleOptions = draft.titleOptions;
          p.script.hooks = draft.hooks;
          p.script.sections = {
            hook: idea.bigQuestion || draft.sections.hook,
            stakes: idea.stakes || draft.sections.stakes,
            development: draft.sections.development,
            rehook: idea.twist || draft.sections.rehook,
            contrast: draft.sections.contrast,
            payoff: idea.payoff || draft.sections.payoff
          };
          p.script.fullText = Object.values(p.script.sections).join('\n\n');
        }
        ctx.touch();
        toast('Concept sent to Script Studio', 'ok');
        ctx.navigate('script');
      });
    });

    el.querySelectorAll('[data-copy-tpl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = FS_DATA.FREE_PROMPT_TEMPLATES.find((t) => t.id === btn.dataset.copyTpl);
        if (tpl) copyWithToast(FS_GEN.fillTemplate(tpl.body, vars), 'Prompt copied — paste into any free AI chat');
      });
    });
  }

  /* =========================================================
     MODULE 3: SCRIPT STUDIO
     ========================================================= */
  function renderScript(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const wordCount = FS_GEN.estimateWords(p.script.fullText);
    const estSec = FS_GEN.estimateSeconds(p.script.fullText, p.language);
    const range = FS_GEN.targetWordRange(p.duration, p.language);
    const paceStatus = !wordCount
      ? { cls: '', text: 'Empty draft' }
      : estSec > p.duration * 1.15
        ? { cls: 'badge-danger', text: `Long (+${estSec - p.duration}s)` }
        : estSec < p.duration * 0.72
          ? { cls: 'badge-amber', text: `Short (-${p.duration - estSec}s)` }
          : { cls: 'badge-ok', text: 'On target' };

    const beats = [
      { key: 'hook', label: '1. Hook', hint: 'Strongest relevant opening — zero greeting or slow intro.' },
      { key: 'stakes', label: '2. Context & Stakes', hint: 'Why this matters right now and what is at stake.' },
      { key: 'development', label: '3. Development', hint: 'Concrete facts, proof, or progression. Mark unverified stats [VERIFY].' },
      { key: 'rehook', label: '4. Re-hook / Head Fake', hint: 'Fresh question or twist before viewer attention dips.' },
      { key: 'contrast', label: '5. Contrast / Escalation', hint: 'Make expected vs actual or A vs B crystal clear.' },
      { key: 'payoff', label: '6. Payoff', hint: 'Satisfying crisp resolution — no generic "thanks for watching".' }
    ];

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 3 • Storytelling Engine',
        title: 'Script Studio',
        subtitle: 'Dopamine Loop story structure with English & Filipino/Taglish support, 3 hook alternatives, local tightening, and duration calibration.'
      })}
      ${pipelineStrip('script', progress)}

      <section class="card mb-3">
        <div class="stats-row mb-3">
          <div class="stat-box">
            <div class="stat-val" id="sc-words">${wordCount}</div>
            <div class="stat-lbl">Words (target ~${range.ideal})</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" id="sc-est">${FS_GEN.formatTimecode(estSec)}</div>
            <div class="stat-lbl">Est. read (${range.wpm} WPM)</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${FS_GEN.formatTimecode(p.duration)}</div>
            <div class="stat-lbl">Target length</div>
          </div>
        </div>

        <div class="form-grid cols-3">
          <label class="field">
            <span class="field-label">Language</span>
            <select class="select" id="sc-lang">
              <option value="en" ${p.language === 'en' ? 'selected' : ''}>English</option>
              <option value="fil" ${p.language === 'fil' ? 'selected' : ''}>Filipino / Taglish</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Tone</span>
            <select class="select" id="sc-tone">
              ${FS_DATA.TONES.map((t) => `<option value="${esc(t)}" ${p.tone === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Target Duration (sec)</span>
            <input type="number" class="input" id="sc-dur" min="15" max="1200" step="5" value="${p.duration}">
          </label>
        </div>

        <div class="row-wrap mt-3">
          <button type="button" class="btn btn-primary" id="btn-gen-script">${icon('sparkles', 16)} Generate Draft & Hooks</button>
          <button type="button" class="btn btn-soft" id="btn-gen-titles">Generate Titles</button>
          <button type="button" class="btn" id="btn-tighten">Tighten & Cut Fillers</button>
          <span class="badge ${paceStatus.cls}" id="sc-pace-badge">${paceStatus.text}</span>
        </div>
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Title Options (${p.script.titleOptions.length})</h2>
        </div>
        <label class="field mb-2">
          <span class="field-label">Active Video Title</span>
          <input type="text" class="input" id="sc-active-title" value="${esc(p.script.selectedTitle || p.title)}" placeholder="Choose or write your video title">
        </label>
        ${p.script.titleOptions.length ? `
          <div class="stack">
            ${p.script.titleOptions.map((t) => `
              <button type="button" class="option-card ${t === p.script.selectedTitle ? 'selected' : ''}" data-pick-title="${esc(t)}" style="text-align:left;width:100%;">
                <div class="row-between">
                  <span style="font-size:13.5px;font-weight:600;">${esc(t)}</span>
                  <span class="text-xs muted mono">${t.length}c</span>
                </div>
              </button>
            `).join('')}
          </div>
        ` : `<p class="text-xs muted">Tap “Generate Titles” to populate 5 truthful title options.</p>`}
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">3 Hook Alternatives</h2>
          <button type="button" class="btn btn-sm" id="btn-gen-hooks">Regenerate Hooks</button>
        </div>
        ${p.script.hooks.length ? `
          <div class="stack">
            ${p.script.hooks.map((h, i) => `
              <div class="option-card ${i === p.script.selectedHookIndex ? 'selected' : ''}">
                <div class="row-between">
                  <span class="badge ${i === p.script.selectedHookIndex ? 'badge-amber' : ''}">${esc(h.label)}</span>
                  <button type="button" class="btn btn-sm ${i === p.script.selectedHookIndex ? 'btn-soft' : ''}" data-pick-hook="${i}">${i === p.script.selectedHookIndex ? 'Active Hook' : 'Use Hook'}</button>
                </div>
                <textarea class="textarea" data-edit-hook="${i}" style="min-height:64px;">${esc(h.text)}</textarea>
              </div>
            `).join('')}
          </div>
        ` : `<p class="text-xs muted">Generate hooks above to compare Curiosity Gap, Bold Contrast, and Practical Stakes openings.</p>`}
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Story Structure (Dopamine Loop)</h2>
          <button type="button" class="btn btn-sm btn-soft" id="btn-sync-full">Combine into Full Script ↓</button>
        </div>
        <div class="stack">
          ${beats.map((b) => `
            <div class="sub-item">
              <div class="row-between mb-1">
                <div class="row">${beatBadge(b.key)}<strong style="font-size:13px;">${esc(b.label)}</strong></div>
                <span class="text-xs muted">${esc(b.hint)}</span>
              </div>
              <textarea class="textarea" data-beat-field="${b.key}" style="min-height:76px;" placeholder="Write your ${esc(b.label.toLowerCase())} narration...">${esc(p.script.sections[b.key] || '')}</textarea>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Complete Narration Script</h2>
          <div class="row-wrap">
            <button type="button" class="btn btn-sm btn-info" id="btn-copy-script">${icon('copy', 14)} Copy Script</button>
            <button type="button" class="btn btn-sm" id="btn-copy-rewrite-prompt">Copy AI Rewrite Prompt</button>
          </div>
        </div>
        <textarea class="textarea textarea-lg" id="sc-full-text" placeholder="Write or generate your complete spoken script here...">${esc(p.script.fullText)}</textarea>
        <p class="text-xs muted mt-1">Note: Replace any <code>[VERIFY]</code> or <code>[INSERT]</code> markers with checked facts before recording.</p>

        <label class="field mt-3">
          <span class="field-label">Research / Source Notes</span>
          <textarea class="textarea" id="sc-notes" style="min-height:70px;" placeholder="Paste links, stats, or citations to verify your script">${esc(p.script.notes || '')}</textarea>
        </label>

        <div class="row-wrap mt-3">
          <button type="button" class="btn btn-primary btn-block" id="btn-to-storyboard">${icon('layout', 17)} Auto-Divide Script into Storyboard →</button>
        </div>
      </section>
    `;

    function updateScriptMetrics() {
      const wc = FS_GEN.estimateWords(p.script.fullText);
      const sec = FS_GEN.estimateSeconds(p.script.fullText, p.language);
      el.querySelector('#sc-words').textContent = wc;
      el.querySelector('#sc-est').textContent = FS_GEN.formatTimecode(sec);
      const badge = el.querySelector('#sc-pace-badge');
      badge.className = 'badge';
      if (!wc) badge.textContent = 'Empty draft';
      else if (sec > p.duration * 1.15) { badge.classList.add('badge-danger'); badge.textContent = `Long (+${sec - p.duration}s)`; }
      else if (sec < p.duration * 0.72) { badge.classList.add('badge-amber'); badge.textContent = `Short (-${p.duration - sec}s)`; }
      else { badge.classList.add('badge-ok'); badge.textContent = 'On target'; }
    }

    el.querySelector('#sc-lang').addEventListener('change', (e) => {
      p.language = e.target.value;
      p.voice.targetWpm = p.language === 'fil' ? 135 : 150;
      ctx.touch();
      ctx.rerender();
    });
    el.querySelector('#sc-tone').addEventListener('change', (e) => { p.tone = e.target.value; ctx.touch(); });
    el.querySelector('#sc-dur').addEventListener('change', (e) => {
      p.duration = Math.max(15, Math.min(1200, Number(e.target.value) || 45));
      ctx.touch();
      ctx.rerender();
    });

    el.querySelector('#sc-active-title').addEventListener('input', (e) => {
      p.script.selectedTitle = e.target.value;
      if (e.target.value.trim()) p.title = e.target.value.trim();
      ctx.touch();
      ctx.updateTopbar();
    });

    el.querySelector('#btn-gen-titles').addEventListener('click', () => {
      p.script.titleOptions = FS_GEN.generateTitles(p);
      ctx.touch();
      ctx.rerender();
      toast('5 title options generated', 'ok');
    });

    el.querySelectorAll('[data-pick-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.script.selectedTitle = btn.dataset.pickTitle;
        p.title = btn.dataset.pickTitle;
        ctx.touch();
        ctx.updateTopbar();
        ctx.rerender();
        toast('Title selected', 'ok');
      });
    });

    el.querySelector('#btn-gen-hooks').addEventListener('click', () => {
      p.script.hooks = FS_GEN.generateHooks(p);
      ctx.touch();
      ctx.rerender();
      toast('3 hook options generated', 'ok');
    });

    el.querySelectorAll('[data-pick-hook]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pickHook);
        p.script.selectedHookIndex = idx;
        if (p.script.hooks[idx]) {
          p.script.sections.hook = p.script.hooks[idx].text;
          p.script.fullText = Object.values(p.script.sections).filter((v) => v && v.trim()).join('\n\n');
        }
        ctx.touch();
        ctx.rerender();
        toast('Hook applied to script opening', 'ok');
      });
    });

    el.querySelectorAll('[data-edit-hook]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const idx = Number(ta.dataset.editHook);
        if (p.script.hooks[idx]) p.script.hooks[idx].text = ta.value;
        ctx.touch();
      });
    });

    el.querySelectorAll('[data-beat-field]').forEach((ta) => {
      ta.addEventListener('input', () => {
        p.script.sections[ta.dataset.beatField] = ta.value;
        ctx.touch();
      });
    });

    el.querySelector('#btn-sync-full').addEventListener('click', () => {
      const combined = ['hook','stakes','development','rehook','contrast','payoff']
        .map((k) => (p.script.sections[k] || '').trim())
        .filter(Boolean)
        .join('\n\n');
      p.script.fullText = combined;
      el.querySelector('#sc-full-text').value = combined;
      updateScriptMetrics();
      ctx.touch();
      toast('Combined story structure into full script', 'ok');
    });

    el.querySelector('#sc-full-text').addEventListener('input', (e) => {
      p.script.fullText = e.target.value;
      updateScriptMetrics();
      ctx.touch();
    });

    el.querySelector('#sc-notes').addEventListener('input', (e) => {
      p.script.notes = e.target.value;
      ctx.touch();
    });

    el.querySelector('#btn-gen-script').addEventListener('click', () => {
      const apply = () => {
        const draft = FS_GEN.generateScriptDraft(p);
        p.script.titleOptions = draft.titleOptions;
        if (!p.script.selectedTitle) p.script.selectedTitle = draft.titleOptions[0];
        p.script.hooks = draft.hooks;
        p.script.sections = draft.sections;
        p.script.fullText = draft.fullText;
        ctx.touch();
        ctx.rerender();
        toast('Structured draft & hooks generated locally', 'ok');
      };
      if (p.script.fullText.trim().length > 20) {
        confirmDialog({
          title: 'Replace current script draft?',
          message: 'Generating a new local template draft will overwrite the current script sections and full narration.',
          confirmLabel: 'Replace Draft',
          danger: true,
          onConfirm: apply
        });
      } else {
        apply();
      }
    });

    el.querySelector('#btn-tighten').addEventListener('click', () => {
      const before = FS_GEN.estimateWords(p.script.fullText);
      if (!before) { toast('Write or generate a script first.', 'info'); return; }
      const tightened = FS_GEN.tightenScript(p.script.fullText);
      const after = FS_GEN.estimateWords(tightened);
      p.script.fullText = tightened;
      el.querySelector('#sc-full-text').value = tightened;
      updateScriptMetrics();
      ctx.touch();
      toast(after < before ? `Trimmed ${before - after} filler words` : 'Script already looks tight!', 'ok');
    });

    el.querySelector('#btn-copy-script').addEventListener('click', () => copyWithToast(p.script.fullText, 'Script copied'));
    el.querySelector('#btn-copy-rewrite-prompt').addEventListener('click', () => {
      const tpl = FS_DATA.FREE_PROMPT_TEMPLATES.find((t) => t.id === 'script-tighten');
      const filled = FS_GEN.fillTemplate(tpl.body, {
        format: p.format === 'shorts' ? 'YouTube Shorts' : 'Long-form Video',
        duration: p.duration,
        language: p.language === 'fil' ? 'Filipino / Taglish' : 'English',
        script: p.script.fullText || '[Paste your script]'
      });
      copyWithToast(filled, 'AI rewrite prompt copied');
    });

    el.querySelector('#btn-to-storyboard').addEventListener('click', () => {
      if (!p.script.fullText.trim()) {
        toast('Add narration text first before building scenes.', 'error');
        return;
      }
      const go = () => {
        p.scenes = FS_GEN.divideScriptIntoScenes(p);
        p.sound.sceneAudio = FS_GEN.suggestSceneAudio(p.scenes);
        ctx.touch();
        toast(`Created ${p.scenes.length} storyboard scenes`, 'ok');
        ctx.navigate('storyboard');
      };
      if (p.scenes.length > 0) {
        confirmDialog({
          title: 'Rebuild storyboard scenes?',
          message: `You already have ${p.scenes.length} scene(s). Auto-dividing will replace them with fresh scenes from your current script.`,
          confirmLabel: 'Rebuild Scenes',
          danger: true,
          onConfirm: go
        });
      } else {
        go();
      }
    });
  }

  /* =========================================================
     MODULE 4: STORYBOARD STUDIO
     ========================================================= */
  function renderStoryboard(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const timeline = FS_GEN.getSceneTimeline(p.scenes);
    const totalDur = timeline.length ? timeline[timeline.length - 1].end : 0;

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 4 • Visual Planning',
        title: 'Storyboard Studio',
        subtitle: 'Divide your script into timed scenes with visual descriptions, camera directions, transitions, and character consistency.',
        actionsHtml: `
          <button type="button" class="btn btn-soft btn-sm" id="sb-auto-split">${icon('sparkles', 15)} Auto-Split Script</button>
          <button type="button" class="btn btn-primary btn-sm" id="sb-add-scene">${icon('plus', 15)} Add Scene</button>
        `
      })}
      ${pipelineStrip('storyboard', progress)}

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Character & Visual Consistency Sheet</h2>
          <span class="badge">Synced to Visual Studio</span>
        </div>
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Visual Style</span>
            <select class="select" id="sb-style">
              ${FS_DATA.VISUAL_STYLES.map((s) => `<option value="${s.id}" ${p.consistency.styleId === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Color Palette</span>
            <input type="text" class="input" id="sb-palette" value="${esc(p.consistency.palette)}">
          </label>
          <label class="field">
            <span class="field-label">Recurring Character / Subject</span>
            <input type="text" class="input" id="sb-char" value="${esc(p.consistency.character)}" placeholder="e.g., Anonymous hands only, matte black watch">
          </label>
          <label class="field">
            <span class="field-label">Location / World</span>
            <input type="text" class="input" id="sb-loc" value="${esc(p.consistency.location)}" placeholder="e.g., Dark wooden desk, subtle city bokeh">
          </label>
        </div>
      </section>

      <div class="row-between mb-2">
        <div class="row-wrap">
          <span class="badge badge-amber">${timeline.length} scenes</span>
          <span class="badge ${Math.abs(totalDur - p.duration) <= 5 ? 'badge-ok' : 'badge-info'}">Total ${FS_GEN.formatTimecode(totalDur)} / Target ${FS_GEN.formatTimecode(p.duration)}</span>
        </div>
        <button type="button" class="btn btn-sm btn-soft" data-nav="visuals">Visual Prompts →</button>
      </div>

      ${timeline.length ? `
        <div class="stack">
          ${timeline.map((item) => {
            const s = item.scene;
            return `
              <article class="scene-card" data-scene-id="${esc(s.id)}">
                <div class="scene-header">
                  <div class="row-wrap">
                    <span class="scene-num">S${item.index + 1}</span>
                    ${beatBadge(s.beat)}
                    <span class="mono text-xs muted">${FS_GEN.formatTimecode(item.start)}–${FS_GEN.formatTimecode(item.end)}</span>
                  </div>
                  <div class="row">
                    <button type="button" class="btn btn-icon-sm btn-ghost" data-move-up="${item.index}" ${item.index === 0 ? 'disabled' : ''} aria-label="Move scene up">${icon('arrowUp', 15)}</button>
                    <button type="button" class="btn btn-icon-sm btn-ghost" data-move-down="${item.index}" ${item.index === timeline.length - 1 ? 'disabled' : ''} aria-label="Move scene down">${icon('arrowDown', 15)}</button>
                    <button type="button" class="btn btn-icon-sm btn-ghost" data-dup-scene="${item.index}" aria-label="Duplicate scene">${icon('duplicate', 15)}</button>
                    <button type="button" class="btn btn-icon-sm btn-danger" data-del-scene="${item.index}" aria-label="Delete scene">${icon('trash', 15)}</button>
                  </div>
                </div>
                <div class="form-grid cols-3 mb-2">
                  <label class="field">
                    <span class="field-label">Story Beat</span>
                    <select class="select" data-s-field="beat" data-idx="${item.index}">
                      ${Object.entries(FS_DATA.BEAT_META).map(([k, v]) => `<option value="${k}" ${s.beat === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
                    </select>
                  </label>
                  <label class="field">
                    <span class="field-label">Duration (sec)</span>
                    <input type="number" class="input" min="1" max="120" value="${s.duration}" data-s-field="duration" data-idx="${item.index}">
                  </label>
                  <label class="field">
                    <span class="field-label">On-Screen Text</span>
                    <input type="text" class="input" value="${esc(s.onScreenText)}" data-s-field="onScreenText" data-idx="${item.index}" placeholder="2–4 punchy words">
                  </label>
                </div>
                <div class="form-grid cols-2">
                  <label class="field">
                    <span class="field-label">Narration</span>
                    <textarea class="textarea" style="min-height:74px" data-s-field="narration" data-idx="${item.index}">${esc(s.narration)}</textarea>
                  </label>
                  <label class="field">
                    <span class="field-label">Visual Description</span>
                    <textarea class="textarea" style="min-height:74px" data-s-field="visual" data-idx="${item.index}">${esc(s.visual)}</textarea>
                  </label>
                  <label class="field">
                    <span class="field-label">Camera Direction</span>
                    <select class="select" data-s-field="camera" data-idx="${item.index}">
                      ${FS_DATA.CAMERA_MOVES.map((m) => `<option value="${esc(m)}" ${s.camera === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
                    </select>
                  </label>
                  <label class="field">
                    <span class="field-label">Transition Out</span>
                    <select class="select" data-s-field="transition" data-idx="${item.index}">
                      ${FS_DATA.TRANSITIONS.map((t) => `<option value="${esc(t)}" ${s.transition === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
                    </select>
                  </label>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-icon">${icon('layout', 22)}</div>
          <div class="empty-title">No storyboard scenes yet</div>
          <div class="empty-desc">Tap “Auto-Split Script” to turn your narration into timed scenes, or add scenes manually.</div>
          <button type="button" class="btn btn-primary btn-sm" id="sb-empty-split">Auto-Split From Script</button>
        </div>
      `}
    `;

    el.querySelector('#sb-style').addEventListener('change', (e) => { p.consistency.styleId = e.target.value; ctx.touch(); });
    el.querySelector('#sb-palette').addEventListener('input', (e) => { p.consistency.palette = e.target.value; ctx.touch(); });
    el.querySelector('#sb-char').addEventListener('input', (e) => { p.consistency.character = e.target.value; ctx.touch(); });
    el.querySelector('#sb-loc').addEventListener('input', (e) => { p.consistency.location = e.target.value; ctx.touch(); });

    const doSplit = () => {
      if (!p.script.fullText.trim()) {
        toast('Write a script in Script Studio first.', 'error');
        ctx.navigate('script');
        return;
      }
      const run = () => {
        p.scenes = FS_GEN.divideScriptIntoScenes(p);
        p.sound.sceneAudio = FS_GEN.suggestSceneAudio(p.scenes);
        ctx.touch();
        ctx.rerender();
        toast(`Built ${p.scenes.length} scenes`, 'ok');
      };
      if (p.scenes.length) {
        confirmDialog({
          title: 'Replace existing scenes?',
          message: 'This will regenerate all scenes from your current Script Studio text.',
          confirmLabel: 'Replace',
          danger: true,
          onConfirm: run
        });
      } else {
        run();
      }
    };

    el.querySelector('#sb-auto-split').addEventListener('click', doSplit);
    el.querySelector('#sb-empty-split')?.addEventListener('click', doSplit);

    el.querySelector('#sb-add-scene').addEventListener('click', () => {
      p.scenes.push({
        id: FS_DATA.uid('scn'),
        beat: p.scenes.length === 0 ? 'hook' : 'development',
        duration: 5,
        narration: '',
        visual: '',
        camera: FS_DATA.CAMERA_MOVES[0],
        transition: FS_DATA.TRANSITIONS[0],
        onScreenText: '',
        imagePromptOverride: '',
        videoPromptOverride: '',
        stockKeywords: ''
      });
      ctx.touch();
      ctx.rerender();
      toast('Added blank scene', 'ok');
    });

    el.querySelectorAll('[data-s-field]').forEach((input) => {
      const idx = Number(input.dataset.idx);
      const field = input.dataset.sField;
      const evName = input.tagName === 'SELECT' || field === 'duration' ? 'change' : 'input';
      input.addEventListener(evName, () => {
        const s = p.scenes[idx];
        if (!s) return;
        s[field] = field === 'duration' ? Math.max(1, Number(input.value) || 1) : input.value;
        ctx.touch();
        if (field === 'duration' || field === 'beat') ctx.rerender();
      });
    });

    el.querySelectorAll('[data-move-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.moveUp);
        if (i <= 0) return;
        [p.scenes[i - 1], p.scenes[i]] = [p.scenes[i], p.scenes[i - 1]];
        ctx.touch();
        ctx.rerender();
      });
    });

    el.querySelectorAll('[data-move-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.moveDown);
        if (i >= p.scenes.length - 1) return;
        [p.scenes[i + 1], p.scenes[i]] = [p.scenes[i], p.scenes[i + 1]];
        ctx.touch();
        ctx.rerender();
      });
    });

    el.querySelectorAll('[data-dup-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.dupScene);
        const clone = { ...p.scenes[i], id: FS_DATA.uid('scn') };
        p.scenes.splice(i + 1, 0, clone);
        ctx.touch();
        ctx.rerender();
        toast('Scene duplicated', 'ok');
      });
    });

    el.querySelectorAll('[data-del-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.delScene);
        p.scenes.splice(i, 1);
        ctx.touch();
        ctx.rerender();
        toast('Scene deleted', 'info');
      });
    });
  }

  /* =========================================================
     MODULE 5: VISUAL STUDIO
     ========================================================= */
  function renderVisuals(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 5 • Image & Video Prompts',
        title: 'Visual Studio',
        subtitle: 'Detailed image-generation prompts, AI video prompts, free stock search keywords, consistency locks, and local reference images.'
      })}
      ${pipelineStrip('visuals', progress)}

      <div class="notice notice-amber mb-3">
        ${icon('alert', 17)}
        <div>
          <strong>External Free Service Required for Rendering:</strong> This app does <em>not</em> generate actual images or videos inside the browser. Copy each scene prompt into free external tools — <strong>Bing Image Creator</strong>, <strong>Canva Magic Media (free limits)</strong>, <strong>Leonardo free tier</strong>, or grab free clips from <strong>Pexels / Pixabay</strong>.
        </div>
      </div>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Global Look & Consistency Lock</h2>
          <span class="badge badge-ok">Auto-injected</span>
        </div>
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Aspect Ratio</span>
            <select class="select" id="vis-ratio">
              <option value="9:16" ${p.visuals.aspectRatio === '9:16' ? 'selected' : ''}>9:16 Vertical (Shorts)</option>
              <option value="16:9" ${p.visuals.aspectRatio === '16:9' ? 'selected' : ''}>16:9 Widescreen (Long-form)</option>
              <option value="4:5" ${p.visuals.aspectRatio === '4:5' ? 'selected' : ''}>4:5 Feed Portrait</option>
              <option value="1:1" ${p.visuals.aspectRatio === '1:1' ? 'selected' : ''}>1:1 Square</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Style Preset</span>
            <select class="select" id="vis-style">
              ${FS_DATA.VISUAL_STYLES.map((s) => `<option value="${s.id}" ${p.consistency.styleId === s.id ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Lighting Preset</span>
            <select class="select" id="vis-light">
              ${FS_DATA.LIGHTING_PRESETS.map((l) => `<option value="${esc(l)}" ${p.consistency.lighting === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Camera / Composition</span>
            <input type="text" class="input" id="vis-cam" value="${esc(p.consistency.cameraLook)}">
          </label>
          <label class="field">
            <span class="field-label">Consistent Character / Subject</span>
            <input type="text" class="input" id="vis-char" value="${esc(p.consistency.character)}">
          </label>
          <label class="field">
            <span class="field-label">Consistent Location</span>
            <input type="text" class="input" id="vis-loc" value="${esc(p.consistency.location)}">
          </label>
        </div>
        <label class="field mt-2">
          <span class="field-label">Negative Prompt (What to avoid)</span>
          <input type="text" class="input" id="vis-neg" value="${esc(p.consistency.negativePrompt)}">
        </label>
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Reference Images (${p.visuals.referenceAssets.length})</h2>
          <label class="btn btn-sm btn-soft" style="cursor:pointer;">
            ${icon('plus', 15)} Upload Reference
            <input type="file" id="vis-ref-input" class="hidden-input" accept="image/*" multiple>
          </label>
        </div>
        <p class="text-xs muted mb-2">Compressed copies are stored locally inside your browser (IndexedDB) so they stay available after refreshing.</p>
        ${p.visuals.referenceAssets.length ? `
          <div class="ref-grid" id="vis-ref-grid">
            ${p.visuals.referenceAssets.map((asset) => `
              <div class="ref-card">
                <div class="ref-img-wrap">
                  <img data-ref-img="${esc(asset.id)}" alt="${esc(asset.label || asset.name)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">
                </div>
                <div class="ref-body">
                  <input type="text" class="input" style="min-height:34px;font-size:12px;padding:4px 8px;" data-ref-label="${esc(asset.id)}" value="${esc(asset.label || asset.name)}" placeholder="Label">
                  <div class="row-between">
                    <span class="text-xs muted">${esc(asset.category || 'Ref')} • ${formatBytes(asset.size)}</span>
                    <button type="button" class="btn btn-icon-sm btn-danger" data-del-ref="${esc(asset.id)}" aria-label="Remove image">${icon('trash', 13)}</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">No reference images yet. Upload character, color palette, or location shots from your Android gallery.</div>`}
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Scene-by-Scene Prompts (${p.scenes.length})</h2>
          ${p.scenes.length ? `<button type="button" class="btn btn-sm btn-info" id="vis-copy-all">${icon('copy', 14)} Copy All Prompts</button>` : ''}
        </div>
        ${p.scenes.length ? `
          <div class="stack">
            ${p.scenes.map((s, idx) => {
              const imgPrompt = FS_GEN.buildImagePrompt(p, s);
              const vidPrompt = FS_GEN.buildVideoPrompt(p, s);
              const stockKw = s.stockKeywords || FS_GEN.buildStockKeywords(p, s.narration);
              return `
                <article class="sub-item">
                  <div class="row-between mb-2">
                    <div class="row-wrap">
                      <span class="scene-num">S${idx + 1}</span>
                      ${beatBadge(s.beat)}
                      <span class="badge">${s.duration}s</span>
                    </div>
                    <span class="text-xs muted">${esc(s.camera)}</span>
                  </div>
                  <div class="text-sm mb-2"><strong>Free stock keywords:</strong> <span class="mono" style="color:var(--info);">${esc(stockKw)}</span>
                    <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px;padding:0 7px;" data-copy-text="${esc(stockKw)}" data-copy-lbl="Stock keywords copied">${icon('copy', 13)}</button>
                  </div>
                  <div class="mb-2">
                    <div class="row-between mb-1">
                      <span class="field-label">Image-Generation Prompt</span>
                      <button type="button" class="btn btn-sm btn-soft" data-copy-img="${idx}">${icon('copy', 13)} Copy</button>
                    </div>
                    <pre class="prompt-box">${esc(imgPrompt)}</pre>
                  </div>
                  <div>
                    <div class="row-between mb-1">
                      <span class="field-label">AI Video-Generation Prompt</span>
                      <button type="button" class="btn btn-sm btn-info" data-copy-vid="${idx}">${icon('copy', 13)} Copy</button>
                    </div>
                    <pre class="prompt-box">${esc(vidPrompt)}</pre>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-icon">${icon('image', 22)}</div>
            <div class="empty-title">No scenes to build prompts for</div>
            <div class="empty-desc">Create scenes in Storyboard Studio first, and Visual Studio will automatically generate locked prompts for every shot.</div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="storyboard">Go to Storyboard</button>
          </div>
        `}
      </section>
    `;

    // Hydrate reference image previews from IndexedDB
    p.visuals.referenceAssets.forEach(async (asset) => {
      const imgEl = el.querySelector(`[data-ref-img="${CSS.escape(asset.id)}"]`);
      if (!imgEl) return;
      try {
        let url = refUrlCache.get(asset.id);
        if (!url) {
          const blob = await FS_STORAGE.getMediaBlob(asset.id);
          if (blob) {
            url = URL.createObjectURL(blob);
            refUrlCache.set(asset.id, url);
          }
        }
        if (url) imgEl.src = url;
      } catch {
        // Leave blank if missing
      }
    });

    el.querySelector('#vis-ratio').addEventListener('change', (e) => { p.visuals.aspectRatio = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelector('#vis-style').addEventListener('change', (e) => { p.consistency.styleId = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelector('#vis-light').addEventListener('change', (e) => { p.consistency.lighting = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelector('#vis-cam').addEventListener('input', (e) => { p.consistency.cameraLook = e.target.value; ctx.touch(); });
    el.querySelector('#vis-char').addEventListener('input', (e) => { p.consistency.character = e.target.value; ctx.touch(); });
    el.querySelector('#vis-loc').addEventListener('input', (e) => { p.consistency.location = e.target.value; ctx.touch(); });
    el.querySelector('#vis-neg').addEventListener('input', (e) => { p.consistency.negativePrompt = e.target.value; ctx.touch(); });

    el.querySelector('#vis-ref-input').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      if (!files.length) return;
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        try {
          const compressed = await compressImageToBlob(file, 960, 0.8);
          const id = FS_DATA.uid('ref');
          await FS_STORAGE.saveMediaBlob(id, compressed, { name: file.name, type: compressed.type });
          p.visuals.referenceAssets.unshift({
            id,
            name: file.name,
            label: file.name.replace(/\.[^.]+$/, ''),
            category: 'Style/Ref',
            size: compressed.size,
            createdAt: new Date().toISOString()
          });
          added++;
        } catch (err) {
          toast(`Could not store ${file.name}: ${err.message}`, 'error');
        }
      }
      if (added) {
        ctx.touch();
        ctx.rerender();
        toast(`Saved ${added} reference image(s) locally`, 'ok');
      }
    });

    el.querySelectorAll('[data-ref-label]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const asset = p.visuals.referenceAssets.find((a) => a.id === inp.dataset.refLabel);
        if (asset) { asset.label = inp.value; ctx.touch(); }
      });
    });

    el.querySelectorAll('[data-del-ref]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delRef;
        revokeRefUrl(id);
        await FS_STORAGE.deleteMediaBlob(id).catch(() => {});
        p.visuals.referenceAssets = p.visuals.referenceAssets.filter((a) => a.id !== id);
        ctx.touch();
        ctx.rerender();
        toast('Reference image removed', 'info');
      });
    });

    el.querySelectorAll('[data-copy-text]').forEach((btn) => {
      btn.addEventListener('click', () => copyWithToast(btn.dataset.copyText, btn.dataset.copyLbl));
    });
    el.querySelectorAll('[data-copy-img]').forEach((btn) => {
      btn.addEventListener('click', () => copyWithToast(FS_GEN.buildImagePrompt(p, p.scenes[Number(btn.dataset.copyImg)]), 'Image prompt copied'));
    });
    el.querySelectorAll('[data-copy-vid]').forEach((btn) => {
      btn.addEventListener('click', () => copyWithToast(FS_GEN.buildVideoPrompt(p, p.scenes[Number(btn.dataset.copyVid)]), 'Video prompt copied'));
    });
    el.querySelector('#vis-copy-all')?.addEventListener('click', () => {
      const all = p.scenes.map((s, i) => `=== SCENE ${i + 1} (${s.duration}s) ===\n[IMAGE PROMPT]\n${FS_GEN.buildImagePrompt(p, s)}\n\n[VIDEO PROMPT]\n${FS_GEN.buildVideoPrompt(p, s)}`).join('\n\n');
      copyWithToast(all, 'All scene prompts copied');
    });
  }

  return { renderDashboard, renderIdeas, renderScript, renderStoryboard, renderVisuals };
})();
