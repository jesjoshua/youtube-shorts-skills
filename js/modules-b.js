/* =========================================================
   FACELESS STUDIO AI — Modules 6 to 11
   Voice, Sound, Editing Planner, Thumbnail, Publisher, Library
   ========================================================= */
window.FS_MOD_B = (() => {
  'use strict';

  const { icon, esc, beatBadge, toast, copyWithToast, getProjectProgress, viewHeader, pipelineStrip, openModal, closeModal, confirmDialog, formatBytes } = FS_UI;

  const audioUrlCache = new Map();

  function revokeAudioUrl(id) {
    if (audioUrlCache.has(id)) {
      URL.revokeObjectURL(audioUrlCache.get(id));
      audioUrlCache.delete(id);
    }
  }

  async function hydrateAudioElement(el, assetId) {
    const audioEl = el.querySelector(`[data-audio-id="${CSS.escape(assetId)}"]`);
    if (!audioEl) return;
    try {
      let url = audioUrlCache.get(assetId);
      if (!url) {
        const blob = await FS_STORAGE.getMediaBlob(assetId);
        if (blob) {
          url = URL.createObjectURL(blob);
          audioUrlCache.set(assetId, url);
        }
      }
      if (url) audioEl.src = url;
    } catch {
      // Missing blob ignored cleanly
    }
  }

  function stopBrowserSpeech() {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }

  /* =========================================================
     MODULE 6: VOICE STUDIO
     ========================================================= */
  function renderVoice(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const hasSpeechApi = 'speechSynthesis' in window;

    const chunks = p.scenes.length
      ? p.scenes.map((s, i) => ({ id: s.id, title: `Scene ${i + 1} • ${FS_DATA.BEAT_META[s.beat]?.label || s.beat}`, text: s.narration }))
      : Object.entries(p.script.sections || {})
        .filter(([, txt]) => (txt || '').trim())
        .map(([k, txt]) => ({ id: `sec_${k}`, title: FS_DATA.BEAT_META[k]?.label || k, text: txt }));

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 6 • Narration & Audio',
        title: 'Voice Studio',
        subtitle: 'Organize narration sections, set emotion & pacing instructions, copy clean chunks for free TTS or phone recording, and store finished audio files.'
      })}
      ${pipelineStrip('voice', progress)}

      <div class="notice notice-amber mb-3">
        ${icon('alert', 17)}
        <div>
          <strong>No Paid Voice API Connected:</strong> This studio does <em>not</em> generate downloadable AI voiceovers. Copy narration sections into free external tools (<strong>CapCut Text-to-Speech</strong>, <strong>TTSMaker</strong>, <strong>Microsoft Edge Read Aloud</strong>) or record on your Android phone, then import the finished audio below.
        </div>
      </div>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Voice Direction & Pacing</h2>
          <button type="button" class="btn btn-sm btn-info" id="vc-copy-dir">${icon('copy', 14)} Copy Direction</button>
        </div>
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Voice Style</span>
            <select class="select" id="vc-style">
              ${FS_DATA.VOICE_STYLES.map((s) => `<option value="${esc(s)}" ${p.voice.style === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Emotion / Delivery</span>
            <input type="text" class="input" id="vc-emotion" value="${esc(p.voice.emotion)}">
          </label>
          <label class="field">
            <span class="field-label">Pace</span>
            <select class="select" id="vc-pace">
              <option value="slow" ${p.voice.pace === 'slow' ? 'selected' : ''}>Slow & Dramatic (~120 WPM)</option>
              <option value="natural" ${p.voice.pace === 'natural' ? 'selected' : ''}>Natural Conversational (~${p.language === 'fil' ? '135' : '150'} WPM)</option>
              <option value="fast" ${p.voice.pace === 'fast' ? 'selected' : ''}>Punchy Shorts Pace (~165 WPM)</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Pause Cue Formatting</span>
            <label class="check-item" style="min-height:44px;padding:8px 12px;">
              <input type="checkbox" id="vc-pause-toggle" ${p.voice.addPauseCues ? 'checked' : ''}>
              <span class="check-title" style="font-size:13px;">Show [pause 0.4s] cues</span>
            </label>
          </label>
        </div>
        <label class="field mt-2">
          <span class="field-label">Recording / Pronunciation Notes</span>
          <textarea class="textarea" id="vc-notes" style="min-height:68px;">${esc(p.voice.directionNotes)}</textarea>
        </label>
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Narration Sections (${chunks.length})</h2>
          <div class="row-wrap">
            ${hasSpeechApi && chunks.length ? `<button type="button" class="btn btn-sm" id="vc-stop-tts">${icon('stop', 14)} Stop Preview</button>` : ''}
            ${chunks.length ? `<button type="button" class="btn btn-sm btn-soft" id="vc-copy-all">${icon('copy', 14)} Copy All</button>` : ''}
          </div>
        </div>
        ${hasSpeechApi ? `<p class="text-xs muted mb-2">Device preview button uses your browser’s built-in SpeechSynthesis for pacing checks only (cannot be exported as MP3).</p>` : ''}
        ${chunks.length ? `
          <div class="stack">
            ${chunks.map((c, idx) => {
              const formatted = FS_GEN.formatVoiceText(c.text, p.voice.addPauseCues);
              const done = Boolean(p.voice.chunkStatus[c.id]);
              return `
                <div class="option-card ${done ? 'selected' : ''}">
                  <div class="row-between">
                    <span class="badge ${done ? 'badge-ok' : 'badge-amber'}">${esc(c.title)}${done ? ' • Recorded' : ''}</span>
                    <div class="row">
                      ${hasSpeechApi ? `<button type="button" class="btn btn-icon-sm" data-speak-chunk="${idx}" title="Browser pacing preview" aria-label="Preview read aloud">${icon('play', 14)}</button>` : ''}
                      <button type="button" class="btn btn-sm btn-info" data-copy-chunk="${idx}">${icon('copy', 13)} Copy</button>
                      <button type="button" class="btn btn-sm ${done ? 'btn-ok' : ''}" data-toggle-chunk="${esc(c.id)}">${done ? 'Done ✓' : 'Mark Done'}</button>
                    </div>
                  </div>
                  <div class="text-sm" style="line-height:1.55;">${esc(formatted || '(Empty section)')}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-icon">${icon('mic', 22)}</div>
            <div class="empty-title">No narration sections yet</div>
            <div class="empty-desc">Write your script in Script Studio or divide scenes in Storyboard Studio first.</div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="script">Open Script Studio</button>
          </div>
        `}
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Imported Voiceover Audio (${p.voice.audioAssets.length})</h2>
          <label class="btn btn-sm btn-primary" style="cursor:pointer;">
            ${icon('plus', 15)} Import Audio
            <input type="file" id="vc-audio-input" class="hidden-input" accept="audio/*" multiple>
          </label>
        </div>
        <p class="text-xs muted mb-2">Imported MP3/M4A/WAV files are stored in browser IndexedDB so you can play them back after refresh (avoid huge files &gt;25 MB on low-storage phones).</p>
        ${p.voice.audioAssets.length ? `
          <div class="stack">
            ${p.voice.audioAssets.map((a) => `
              <div class="sub-item">
                <div class="row-between mb-1">
                  <div>
                    <div style="font-weight:700;font-size:13.5px;">${esc(a.name)}</div>
                    <div class="text-xs muted">${formatBytes(a.size)} • ${esc(a.type || 'audio')}</div>
                  </div>
                  <button type="button" class="btn btn-icon-sm btn-danger" data-del-voice="${esc(a.id)}" aria-label="Delete audio">${icon('trash', 14)}</button>
                </div>
                <audio controls preload="metadata" data-audio-id="${esc(a.id)}"></audio>
              </div>
            `).join('')}
          </div>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">No finished voice files imported yet.</div>`}
      </section>
    `;

    p.voice.audioAssets.forEach((a) => hydrateAudioElement(el, a.id));

    el.querySelector('#vc-style').addEventListener('change', (e) => { p.voice.style = e.target.value; ctx.touch(); });
    el.querySelector('#vc-emotion').addEventListener('input', (e) => { p.voice.emotion = e.target.value; ctx.touch(); });
    el.querySelector('#vc-pace').addEventListener('change', (e) => {
      p.voice.pace = e.target.value;
      p.voice.targetWpm = e.target.value === 'slow' ? 120 : e.target.value === 'fast' ? 165 : (p.language === 'fil' ? 135 : 150);
      ctx.touch();
    });
    el.querySelector('#vc-pause-toggle').addEventListener('change', (e) => { p.voice.addPauseCues = e.target.checked; ctx.touch(); ctx.rerender(); });
    el.querySelector('#vc-notes').addEventListener('input', (e) => { p.voice.directionNotes = e.target.value; ctx.touch(); });

    el.querySelector('#vc-copy-dir').addEventListener('click', () => {
      copyWithToast(`Voice Style: ${p.voice.style}\nEmotion: ${p.voice.emotion}\nPace: ${p.voice.pace} (~${p.voice.targetWpm} WPM)\nNotes: ${p.voice.directionNotes}`, 'Voice direction copied');
    });

    el.querySelector('#vc-copy-all')?.addEventListener('click', () => {
      const txt = chunks.map((c) => FS_GEN.formatVoiceText(c.text, p.voice.addPauseCues)).filter(Boolean).join('\n\n');
      copyWithToast(txt, 'All narration copied');
    });

    el.querySelector('#vc-stop-tts')?.addEventListener('click', () => { stopBrowserSpeech(); toast('Preview stopped', 'info'); });

    el.querySelectorAll('[data-copy-chunk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = chunks[Number(btn.dataset.copyChunk)];
        if (c) copyWithToast(FS_GEN.formatVoiceText(c.text, p.voice.addPauseCues), 'Section copied');
      });
    });

    el.querySelectorAll('[data-speak-chunk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!hasSpeechApi) return;
        const c = chunks[Number(btn.dataset.speakChunk)];
        if (!c || !c.text) return;
        stopBrowserSpeech();
        const utter = new SpeechSynthesisUtterance(c.text.replace(/\[.*?\]/g, ''));
        utter.lang = p.language === 'fil' ? 'tl-PH' : 'en-US';
        utter.rate = p.voice.pace === 'slow' ? 0.88 : p.voice.pace === 'fast' ? 1.12 : 1.0;
        window.speechSynthesis.speak(utter);
        toast('Playing browser pacing preview…', 'info');
      });
    });

    el.querySelectorAll('[data-toggle-chunk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleChunk;
        p.voice.chunkStatus[id] = !p.voice.chunkStatus[id];
        ctx.touch();
        ctx.rerender();
      });
    });

    el.querySelector('#vc-audio-input').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith('audio/')) continue;
        try {
          const id = FS_DATA.uid('vox');
          await FS_STORAGE.saveMediaBlob(id, file, { name: file.name, type: file.type });
          p.voice.audioAssets.unshift({ id, name: file.name, type: file.type, size: file.size, createdAt: new Date().toISOString() });
          added++;
        } catch (err) {
          toast(`Failed to import ${file.name}: ${err.message}`, 'error');
        }
      }
      if (added) {
        ctx.touch();
        ctx.rerender();
        toast(`Imported ${added} audio file(s)`, 'ok');
      }
    });

    el.querySelectorAll('[data-del-voice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delVoice;
        revokeAudioUrl(id);
        await FS_STORAGE.deleteMediaBlob(id).catch(() => {});
        p.voice.audioAssets = p.voice.audioAssets.filter((a) => a.id !== id);
        ctx.touch();
        ctx.rerender();
        toast('Audio removed', 'info');
      });
    });
  }

  /* =========================================================
     MODULE 7: SOUND STUDIO
     ========================================================= */
  function renderSound(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const activeMood = FS_DATA.MUSIC_CATALOG.find((m) => m.id === p.sound.selectedMusicMoodId) || FS_DATA.MUSIC_CATALOG[0];

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 7 • Music & SFX',
        title: 'Sound Studio',
        subtitle: 'Plan copyright-safe background music, purposeful sound effects, a scene-by-scene sound timeline, and organize local audio assets.'
      })}
      ${pipelineStrip('sound', progress)}

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Background Music Recommendation</h2>
          <span class="badge badge-ok">Free Library Guide</span>
        </div>
        <div class="form-grid cols-2 mb-3">
          <label class="field">
            <span class="field-label">Music Track Name (once chosen)</span>
            <input type="text" class="input" id="snd-track" value="${esc(p.sound.bgmTrackName)}" placeholder="e.g., Dark Fog — YouTube Audio Library">
          </label>
          <label class="field">
            <span class="field-label">Target Mix Level Under Voice</span>
            <select class="select" id="snd-db">
              ${['-24 dB', '-22 dB', '-20 dB', '-18 dB', '-16 dB'].map((db) => `<option value="${db}" ${p.sound.musicVolumeDb === db ? 'selected' : ''}>${db} under voice</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="grid-2">
          ${FS_DATA.MUSIC_CATALOG.map((m) => `
            <div class="option-card ${m.id === p.sound.selectedMusicMoodId ? 'selected' : ''}">
              <div class="row-between">
                <strong style="font-size:13.5px;">${esc(m.mood)}</strong>
                <button type="button" class="btn btn-sm ${m.id === p.sound.selectedMusicMoodId ? 'btn-soft' : ''}" data-pick-mood="${m.id}">${m.id === p.sound.selectedMusicMoodId ? 'Active' : 'Select'}</button>
              </div>
              <div class="text-xs muted">${esc(m.bpm)} • Energy: ${esc(m.energy)} • ${esc(m.db)}</div>
              <div class="text-xs muted">Free source: ${esc(m.source)}</div>
              <div class="row-between mt-1">
                <span class="mono text-xs" style="color:var(--info);">${esc(m.keywords)}</span>
                <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px;padding:0 7px;" data-copy-kw="${esc(m.keywords)}">${icon('copy', 13)}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Scene-by-Scene Sound Timeline</h2>
          ${p.scenes.length ? `<button type="button" class="btn btn-sm btn-soft" id="snd-auto-suggest">${icon('sparkles', 14)} Auto-Suggest Cues</button>` : ''}
        </div>
        ${p.scenes.length ? `
          <div class="stack">
            ${FS_GEN.getSceneTimeline(p.scenes).map((item) => {
              const s = item.scene;
              const sa = p.sound.sceneAudio[s.id] || { sfxId: '', sfxCue: '', musicAction: 'Steady low bed', timingNote: 'Start', volumeDb: '-14 dB' };
              return `
                <div class="sub-item">
                  <div class="row-between mb-2">
                    <div class="row-wrap">
                      <span class="scene-num">S${item.index + 1}</span>
                      ${beatBadge(s.beat)}
                      <span class="mono text-xs muted">${FS_GEN.formatTimecode(item.start)}–${FS_GEN.formatTimecode(item.end)}</span>
                    </div>
                  </div>
                  <div class="form-grid cols-2">
                    <label class="field">
                      <span class="field-label">SFX Selection</span>
                      <select class="select" data-sa-id="${esc(s.id)}" data-sa-f="sfxId">
                        <option value="">None (let voice breathe)</option>
                        ${FS_DATA.SFX_CATALOG.map((sfx) => `<option value="${sfx.id}" ${sa.sfxId === sfx.id ? 'selected' : ''}>${esc(sfx.name)} (${esc(sfx.db)})</option>`).join('')}
                      </select>
                    </label>
                    <label class="field">
                      <span class="field-label">SFX Timing / Cue</span>
                      <input type="text" class="input" data-sa-id="${esc(s.id)}" data-sa-f="sfxCue" value="${esc(sa.sfxCue)}" placeholder="e.g., On key number or cut">
                    </label>
                    <label class="field">
                      <span class="field-label">Music Action</span>
                      <input type="text" class="input" data-sa-id="${esc(s.id)}" data-sa-f="musicAction" value="${esc(sa.musicAction)}" placeholder="Duck, fade in, steady, cut">
                    </label>
                    <label class="field">
                      <span class="field-label">Timestamp Note</span>
                      <input type="text" class="input" data-sa-id="${esc(s.id)}" data-sa-f="timingNote" value="${esc(sa.timingNote)}" placeholder="e.g., 0.0s or last 1s">
                    </label>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">Add scenes in Storyboard Studio to build your sound timeline.</div>`}
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">SFX Search Cheat Sheet (Free Sources)</h2>
          <span class="text-xs muted">Pixabay SFX • Freesound (CC0) • CapCut Audio</span>
        </div>
        <div class="grid-2">
          ${FS_DATA.SFX_CATALOG.map((sfx) => `
            <div class="sub-item">
              <div class="row-between">
                <strong style="font-size:13px;">${esc(sfx.name)}</strong>
                <span class="badge">${esc(sfx.db)}</span>
              </div>
              <div class="text-xs muted mt-1">${esc(sfx.use)}</div>
              <div class="row-between mt-1">
                <span class="mono text-xs" style="color:var(--info);">${esc(sfx.keywords)}</span>
                <button type="button" class="btn btn-ghost btn-sm" style="min-height:28px;padding:0 7px;" data-copy-kw="${esc(sfx.keywords)}">${icon('copy', 13)}</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Sound Asset Organizer (${p.sound.assets.length})</h2>
          <div class="row-wrap">
            <label class="btn btn-sm btn-soft" style="cursor:pointer;">
              ${icon('plus', 14)} Import Audio Clip
              <input type="file" id="snd-file-input" class="hidden-input" accept="audio/*" multiple>
            </label>
            <button type="button" class="btn btn-sm" id="snd-add-link">+ Add Note / Link</button>
          </div>
        </div>
        ${p.sound.assets.length ? `
          <div class="stack">
            ${p.sound.assets.map((a) => `
              <div class="sub-item">
                <div class="row-between mb-1">
                  <div>
                    <span class="badge ${a.kind === 'music' ? 'badge-amber' : 'badge-info'}">${esc(a.kind || 'sfx')}</span>
                    <strong style="font-size:13.5px;margin-left:6px;">${esc(a.name)}</strong>
                  </div>
                  <button type="button" class="btn btn-icon-sm btn-danger" data-del-snd="${esc(a.id)}" aria-label="Remove asset">${icon('trash', 13)}</button>
                </div>
                ${a.hasBlob ? `<audio controls preload="metadata" data-audio-id="${esc(a.id)}" class="mt-1"></audio>` : `<div class="text-xs muted mt-1">${esc(a.url || a.notes || 'External reference')}</div>`}
              </div>
            `).join('')}
          </div>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">Save your selected music/SFX files or free-library bookmarks here. Current mood: <strong>${esc(activeMood.mood)}</strong>.</div>`}
      </section>
    `;

    p.sound.assets.filter((a) => a.hasBlob).forEach((a) => hydrateAudioElement(el, a.id));

    el.querySelector('#snd-track').addEventListener('input', (e) => { p.sound.bgmTrackName = e.target.value; ctx.touch(); });
    el.querySelector('#snd-db').addEventListener('change', (e) => { p.sound.musicVolumeDb = e.target.value; ctx.touch(); });

    el.querySelectorAll('[data-pick-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.sound.selectedMusicMoodId = btn.dataset.pickMood;
        const m = FS_DATA.MUSIC_CATALOG.find((x) => x.id === btn.dataset.pickMood);
        if (m) p.sound.musicVolumeDb = m.db.replace(' under voice', '');
        ctx.touch();
        ctx.rerender();
        toast('Music mood updated', 'ok');
      });
    });

    el.querySelectorAll('[data-copy-kw]').forEach((btn) => {
      btn.addEventListener('click', () => copyWithToast(btn.dataset.copyKw, 'Search keywords copied'));
    });

    el.querySelector('#snd-auto-suggest')?.addEventListener('click', () => {
      p.sound.sceneAudio = FS_GEN.suggestSceneAudio(p.scenes);
      ctx.touch();
      ctx.rerender();
      toast('Suggested SFX & music cues for all scenes', 'ok');
    });

    el.querySelectorAll('[data-sa-id]').forEach((inp) => {
      const id = inp.dataset.saId;
      const f = inp.dataset.saF;
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (!p.sound.sceneAudio[id]) p.sound.sceneAudio[id] = {};
        p.sound.sceneAudio[id][f] = inp.value;
        ctx.touch();
      });
    });

    el.querySelector('#snd-file-input').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith('audio/')) continue;
        try {
          const id = FS_DATA.uid('snd');
          await FS_STORAGE.saveMediaBlob(id, file, { name: file.name, type: file.type });
          p.sound.assets.unshift({ id, name: file.name, kind: file.size > 1024 * 1024 ? 'music' : 'sfx', size: file.size, hasBlob: true });
          added++;
        } catch (err) {
          toast(`Failed to import ${file.name}: ${err.message}`, 'error');
        }
      }
      if (added) { ctx.touch(); ctx.rerender(); toast(`Saved ${added} audio asset(s)`, 'ok'); }
    });

    el.querySelector('#snd-add-link').addEventListener('click', () => {
      openModal({
        title: 'Add Audio Asset Bookmark',
        bodyHtml: `
          <div class="form-grid">
            <label class="field"><span class="field-label">Track / SFX Name *</span><input type="text" class="input" id="al-name" placeholder="e.g., Dark Tension Pulse"></label>
            <label class="field"><span class="field-label">Type</span><select class="select" id="al-kind"><option value="music">Background Music</option><option value="sfx">Sound Effect</option><option value="ambience">Ambience</option></select></label>
            <label class="field"><span class="field-label">Free Source / URL / License Note</span><input type="text" class="input" id="al-url" placeholder="e.g., YouTube Audio Library — No attribution required"></label>
          </div>
        `,
        footerHtml: `<button type="button" class="btn" id="al-cancel">Cancel</button><button type="button" class="btn btn-primary" id="al-save">Save Asset</button>`,
        onMount: (panel) => {
          panel.querySelector('#al-cancel').addEventListener('click', closeModal);
          panel.querySelector('#al-save').addEventListener('click', () => {
            const name = panel.querySelector('#al-name').value.trim();
            if (!name) { toast('Enter a name first.', 'error'); return; }
            p.sound.assets.unshift({
              id: FS_DATA.uid('snd'),
              name,
              kind: panel.querySelector('#al-kind').value,
              url: panel.querySelector('#al-url').value.trim(),
              hasBlob: false
            });
            closeModal();
            ctx.touch();
            ctx.rerender();
            toast('Audio bookmark added', 'ok');
          });
        }
      });
    });

    el.querySelectorAll('[data-del-snd]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.delSnd;
        const asset = p.sound.assets.find((a) => a.id === id);
        if (asset && asset.hasBlob) {
          revokeAudioUrl(id);
          await FS_STORAGE.deleteMediaBlob(id).catch(() => {});
        }
        p.sound.assets = p.sound.assets.filter((a) => a.id !== id);
        ctx.touch();
        ctx.rerender();
        toast('Audio asset removed', 'info');
      });
    });
  }

  /* =========================================================
     MODULE 8: EDITING PLANNER
     ========================================================= */
  function renderEditing(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const timeline = FS_GEN.getSceneTimeline(p.scenes);
    const totalDur = timeline.length ? timeline[timeline.length - 1].end : 0;

    const capcutSteps = [
      { id: 'ec1', title: `New CapCut project (${p.editing.capcutPreset})`, desc: 'Set aspect ratio before dropping clips.' },
      { id: 'ec2', title: 'Import voiceover track & cut dead air', desc: 'Trim pauses longer than 0.3s so pacing stays sharp.' },
      { id: 'ec3', title: 'Place scene visuals matching timeline below', desc: 'Add gentle keyframes (scale 100% → 106%) to still images.' },
      { id: 'ec4', title: `Drop music at ${p.sound.musicVolumeDb} under voice`, desc: 'Keep voice crisp and clearly louder than the beat.' },
      { id: 'ec5', title: 'Add subtle SFX cues & transitions', desc: 'Avoid loud whooshes on every cut.' },
      { id: 'ec6', title: 'Add captions inside safe zone', desc: 'Verify bottom/right YouTube Shorts UI does not block text.' },
      { id: 'ec7', title: 'Final phone check & export', desc: p.editing.exportNotes }
    ];

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 8 • Assembly & CapCut Mobile',
        title: 'Editing Planner',
        subtitle: 'Interactive scene timeline with reordering, editable durations, caption planning, transition & audio placement, and exportable CapCut instructions.',
        actionsHtml: `
          <button type="button" class="btn btn-sm btn-info" id="ed-copy-guide">${icon('copy', 14)} Copy Guide</button>
          <button type="button" class="btn btn-sm btn-primary" id="ed-dl-md">${icon('download', 14)} Export .md</button>
        `
      })}
      ${pipelineStrip('editing', progress)}

      <section class="card mb-3">
        <div class="row-between mb-2">
          <h2 class="section-title">Visual Timeline (${FS_GEN.formatTimecode(totalDur)})</h2>
          <span class="badge ${Math.abs(totalDur - p.duration) <= 5 ? 'badge-ok' : 'badge-amber'}">Target ${FS_GEN.formatTimecode(p.duration)}</span>
        </div>
        ${timeline.length ? `
          <div class="timeline-track" aria-label="Proportional scene timeline">
            ${timeline.map((item) => {
              const meta = FS_DATA.BEAT_META[item.scene.beat] || { hex: '#f59e0b' };
              const grow = Math.max(1, item.duration);
              return `
                <button type="button" class="tl-block" style="flex:${grow} 0 ${Math.max(82, grow * 11)}px;" data-jump-scene="${esc(item.scene.id)}">
                  <div class="tl-block-bar" style="background:${meta.hex}"></div>
                  <div class="tl-block-num">S${item.index + 1} • ${item.duration}s</div>
                  <div class="tl-block-time">${FS_GEN.formatTimecode(item.start)}–${FS_GEN.formatTimecode(item.end)}</div>
                </button>
              `;
            }).join('')}
          </div>
          <p class="text-xs muted mt-1">Tap a block to jump to that scene. Use ↑ / ↓ buttons below to reorder scenes smoothly on Android.</p>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">No scenes yet — create them in Storyboard Studio.</div>`}
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Caption & Export Settings</h2>
          <button type="button" class="btn btn-sm" id="ed-dl-txt">Download .txt Guide</button>
        </div>
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Caption Style</span>
            <select class="select" id="ed-cap-style">
              ${FS_DATA.CAPTION_STYLES.map((cs) => `<option value="${cs.id}" ${p.editing.captionStyleId === cs.id ? 'selected' : ''}>${esc(cs.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">CapCut Export Preset</span>
            <input type="text" class="input" id="ed-preset" value="${esc(p.editing.capcutPreset)}">
          </label>
        </div>
        <label class="field mt-2">
          <span class="field-label">Safe-Zone & Caption Notes</span>
          <textarea class="textarea" id="ed-cap-notes" style="min-height:66px;">${esc(p.editing.captionNotes)}</textarea>
        </label>
      </section>

      ${timeline.length ? `
        <section class="stack mb-3">
          ${timeline.map((item) => {
            const s = item.scene;
            const sa = p.sound.sceneAudio[s.id] || {};
            const sfx = FS_DATA.SFX_CATALOG.find((x) => x.id === sa.sfxId);
            return `
              <article class="scene-card" id="ed-scene-${esc(s.id)}">
                <div class="scene-header">
                  <div class="row-wrap">
                    <span class="scene-num">S${item.index + 1}</span>
                    ${beatBadge(s.beat)}
                    <span class="mono text-xs muted">${FS_GEN.formatTimecode(item.start)} – ${FS_GEN.formatTimecode(item.end)}</span>
                  </div>
                  <div class="row">
                    <button type="button" class="btn btn-icon-sm" data-dur-dec="${item.index}" aria-label="Decrease duration">−</button>
                    <span class="mono text-sm" style="min-width:34px;text-align:center;font-weight:700;">${s.duration}s</span>
                    <button type="button" class="btn btn-icon-sm" data-dur-inc="${item.index}" aria-label="Increase duration">+</button>
                    <button type="button" class="btn btn-icon-sm btn-ghost" data-ed-up="${item.index}" ${item.index === 0 ? 'disabled' : ''} aria-label="Move up">${icon('arrowUp', 15)}</button>
                    <button type="button" class="btn btn-icon-sm btn-ghost" data-ed-down="${item.index}" ${item.index === timeline.length - 1 ? 'disabled' : ''} aria-label="Move down">${icon('arrowDown', 15)}</button>
                  </div>
                </div>
                <div class="form-grid cols-2">
                  <label class="field">
                    <span class="field-label">On-Screen Caption Cue</span>
                    <input type="text" class="input" data-ed-field="onScreenText" data-idx="${item.index}" value="${esc(s.onScreenText)}">
                  </label>
                  <label class="field">
                    <span class="field-label">Transition Out</span>
                    <select class="select" data-ed-field="transition" data-idx="${item.index}">
                      ${FS_DATA.TRANSITIONS.map((t) => `<option value="${esc(t)}" ${s.transition === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
                    </select>
                  </label>
                </div>
                <div class="text-xs muted mt-2">
                  <strong>Visual:</strong> ${esc(s.visual || '—')} &nbsp;•&nbsp;
                  <strong>Camera:</strong> ${esc(s.camera || '—')} &nbsp;•&nbsp;
                  <strong>SFX:</strong> ${esc(sfx ? sfx.name : 'None')} ${sa.timingNote ? `(@ ${esc(sa.timingNote)})` : ''}
                </div>
              </article>
            `;
          }).join('')}
        </section>
      ` : ''}

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">CapCut Mobile Checklist</h2>
          <span class="badge badge-ok">Free App Friendly</span>
        </div>
        <div class="stack">
          ${capcutSteps.map((st) => {
            const done = Boolean(p.editing.manualChecklistDone[st.id]);
            return `
              <label class="check-item ${done ? 'checked' : ''}">
                <input type="checkbox" data-ed-check="${st.id}" ${done ? 'checked' : ''}>
                <div>
                  <div class="check-title">${esc(st.title)}</div>
                  <div class="check-desc">${esc(st.desc)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>
      </section>
    `;

    el.querySelector('#ed-copy-guide').addEventListener('click', () => copyWithToast(FS_GEN.buildEditingGuideMarkdown(p), 'CapCut editing guide copied'));
    el.querySelector('#ed-dl-md').addEventListener('click', () => { FS_EXPORT.exportEditingGuide(p, false); toast('Editing guide (.md) downloaded', 'ok'); });
    el.querySelector('#ed-dl-txt').addEventListener('click', () => { FS_EXPORT.exportEditingGuide(p, true); toast('Editing guide (.txt) downloaded', 'ok'); });

    el.querySelector('#ed-cap-style').addEventListener('change', (e) => { p.editing.captionStyleId = e.target.value; ctx.touch(); });
    el.querySelector('#ed-preset').addEventListener('input', (e) => { p.editing.capcutPreset = e.target.value; ctx.touch(); });
    el.querySelector('#ed-cap-notes').addEventListener('input', (e) => { p.editing.captionNotes = e.target.value; ctx.touch(); });

    el.querySelectorAll('[data-jump-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = el.querySelector(`#ed-scene-${CSS.escape(btn.dataset.jumpScene)}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    el.querySelectorAll('[data-dur-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.durDec);
        p.scenes[i].duration = Math.max(1, (Number(p.scenes[i].duration) || 1) - 1);
        ctx.touch(); ctx.rerender();
      });
    });
    el.querySelectorAll('[data-dur-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.durInc);
        p.scenes[i].duration = Math.min(180, (Number(p.scenes[i].duration) || 1) + 1);
        ctx.touch(); ctx.rerender();
      });
    });
    el.querySelectorAll('[data-ed-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.edUp);
        if (i > 0) { [p.scenes[i - 1], p.scenes[i]] = [p.scenes[i], p.scenes[i - 1]]; ctx.touch(); ctx.rerender(); }
      });
    });
    el.querySelectorAll('[data-ed-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.edDown);
        if (i < p.scenes.length - 1) { [p.scenes[i + 1], p.scenes[i]] = [p.scenes[i], p.scenes[i + 1]]; ctx.touch(); ctx.rerender(); }
      });
    });
    el.querySelectorAll('[data-ed-field]').forEach((inp) => {
      const i = Number(inp.dataset.idx);
      const f = inp.dataset.edField;
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
        p.scenes[i][f] = inp.value;
        ctx.touch();
      });
    });
    el.querySelectorAll('[data-ed-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        p.editing.manualChecklistDone[chk.dataset.edCheck] = chk.checked;
        ctx.touch();
        ctx.rerender();
      });
    });
  }

  /* =========================================================
     MODULE 9: THUMBNAIL STUDIO
     ========================================================= */
  function renderThumbnail(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const th = p.thumbnail;
    const isShort = th.ratio === '9:16';
    const promptText = th.customPrompt || FS_GEN.buildThumbnailPrompt(p);
    const wordsCount = FS_GEN.estimateWords(th.overlayText);

    const bgMap = {
      'dark-contrast': 'radial-gradient(circle at 75% 45%, rgba(245,158,11,0.34), transparent 56%), linear-gradient(135deg, #10141b, #07090c)',
      'cool-warm': 'linear-gradient(105deg, #0e2436 0%, #0d131a 48%, #47250b 100%)',
      'minimal-noir': 'radial-gradient(circle at 70% 50%, rgba(255,255,255,0.12), transparent 55%), #090b0f'
    };

    const subjectPos = th.layout === 'text-right'
      ? 'left:6%;top:18%;width:40%;height:64%;'
      : th.layout === 'text-center'
        ? 'left:22%;bottom:8%;width:56%;height:42%;'
        : 'right:6%;top:18%;width:40%;height:64%;';

    const alignStyle = th.layout === 'text-right'
      ? 'align-items:flex-end;text-align:right;'
      : th.layout === 'text-center'
        ? 'align-items:center;justify-content:flex-start;padding-top:26px;text-align:center;'
        : 'align-items:flex-start;text-align:left;';

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 9 • Packaging & CTR Brief',
        title: 'Thumbnail Studio',
        subtitle: 'Develop high-contrast thumbnail concepts, short mobile-readable text overlays, composition wireframes, and image-generation prompts.'
      })}
      ${pipelineStrip('thumbnail', progress)}

      <div class="notice mb-3">
        ${icon('info', 17)}
        <div>
          <strong>Design Tip:</strong> Generate the clean background image (no text) using a free tool like Bing Image Creator or Leonardo, then add bold text manually in <strong>Canva</strong> or <strong>Photopea</strong> (free in Android browser) so lettering stays sharp.
        </div>
      </div>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Live Composition Wireframe</h2>
          <span class="badge ${wordsCount > 4 ? 'badge-danger' : 'badge-ok'}">${wordsCount} words ${wordsCount > 4 ? '(keep ≤4!)' : ''}</span>
        </div>
        <div class="thumb-canvas ${isShort ? 'ratio-9-16' : 'ratio-16-9'}" id="th-canvas" style="background:${bgMap[th.bgStyle] || bgMap['dark-contrast']};${alignStyle}">
          <div class="thumb-grid-guides"></div>
          <div class="thumb-subject-zone" style="${subjectPos}">Focal Subject</div>
          <div class="thumb-overlay-text" id="th-preview-text" style="color:${esc(th.accentColor)};font-size:${isShort ? '26px' : 'clamp(22px, 5vw, 38px)'};${th.layout === 'text-center' ? 'max-width:92%;' : ''}">${esc(th.overlayText || '2–3 WORDS')}</div>
          <span class="thumb-safe-label">${isShort ? '9:16 Cover' : '16:9 Thumb • Avoid bottom-right time'}</span>
        </div>

        <div class="form-grid cols-2 mt-3">
          <label class="field">
            <span class="field-label">Overlay Text (2–4 words max)</span>
            <input type="text" class="input" id="th-overlay" value="${esc(th.overlayText)}" placeholder="e.g., STILL ON?">
          </label>
          <label class="field">
            <span class="field-label">Format Ratio</span>
            <select class="select" id="th-ratio">
              <option value="16:9" ${th.ratio === '16:9' ? 'selected' : ''}>16:9 YouTube Thumbnail</option>
              <option value="9:16" ${th.ratio === '9:16' ? 'selected' : ''}>9:16 Shorts Cover Frame</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Composition Layout</span>
            <select class="select" id="th-layout">
              <option value="text-left" ${th.layout === 'text-left' ? 'selected' : ''}>Text Left • Subject Right</option>
              <option value="text-right" ${th.layout === 'text-right' ? 'selected' : ''}>Subject Left • Text Right</option>
              <option value="text-center" ${th.layout === 'text-center' ? 'selected' : ''}>Text Top • Subject Bottom</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Background Mood</span>
            <select class="select" id="th-bg">
              <option value="dark-contrast" ${th.bgStyle === 'dark-contrast' ? 'selected' : ''}>Dark Tungsten Glow</option>
              <option value="cool-warm" ${th.bgStyle === 'cool-warm' ? 'selected' : ''}>Cool vs Warm Split</option>
              <option value="minimal-noir" ${th.bgStyle === 'minimal-noir' ? 'selected' : ''}>Minimal Noir Spotlight</option>
            </select>
          </label>
        </div>
        <div class="row-wrap mt-2">
          <span class="field-label">Text Color:</span>
          ${['#f59e0b', '#ffffff', '#38bdf8', '#fb7185', '#34d399'].map((hex) => `
            <button type="button" class="btn btn-icon-sm" data-th-color="${hex}" style="background:${hex};border:2px solid ${th.accentColor === hex ? '#fff' : 'transparent'};" aria-label="Pick color ${hex}"></button>
          `).join('')}
        </div>
      </section>

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">Thumbnail Concepts (${th.concepts.length})</h2>
          <button type="button" class="btn btn-sm btn-primary" id="th-gen-concepts">${icon('sparkles', 14)} Generate 3 Concepts</button>
        </div>
        ${th.concepts.length ? `
          <div class="stack">
            ${th.concepts.map((c, idx) => `
              <div class="option-card ${idx === th.selectedConceptIndex ? 'selected' : ''}">
                <div class="row-between">
                  <strong style="font-size:14px;">${esc(c.title)}</strong>
                  <button type="button" class="btn btn-sm ${idx === th.selectedConceptIndex ? 'btn-soft' : ''}" data-pick-concept="${idx}">${idx === th.selectedConceptIndex ? 'Selected' : 'Use Concept'}</button>
                </div>
                <div class="text-sm muted"><strong>Focal Visual:</strong> ${esc(c.subject)}</div>
                <div class="text-sm muted"><strong>Overlay:</strong> ${esc(c.overlay)} — ${esc(c.note)}</div>
              </div>
            `).join('')}
          </div>
        ` : `<div class="sub-item text-sm muted" style="text-align:center;">Tap “Generate 3 Concepts” to build thumbnail options from your topic.</div>`}
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Background Image Prompt (Text-Free)</h2>
          <div class="row">
            <button type="button" class="btn btn-sm btn-ghost" id="th-reset-prompt">Reset</button>
            <button type="button" class="btn btn-sm btn-info" id="th-copy-prompt">${icon('copy', 14)} Copy Prompt</button>
          </div>
        </div>
        <textarea class="textarea textarea-mono" id="th-prompt" style="min-height:140px;">${esc(promptText)}</textarea>
      </section>
    `;

    el.querySelector('#th-overlay').addEventListener('input', (e) => {
      th.overlayText = e.target.value;
      el.querySelector('#th-preview-text').textContent = th.overlayText || '2–3 WORDS';
      ctx.touch();
    });
    el.querySelector('#th-ratio').addEventListener('change', (e) => { th.ratio = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelector('#th-layout').addEventListener('change', (e) => { th.layout = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelector('#th-bg').addEventListener('change', (e) => { th.bgStyle = e.target.value; ctx.touch(); ctx.rerender(); });
    el.querySelectorAll('[data-th-color]').forEach((btn) => {
      btn.addEventListener('click', () => { th.accentColor = btn.dataset.thColor; ctx.touch(); ctx.rerender(); });
    });

    el.querySelector('#th-gen-concepts').addEventListener('click', () => {
      th.concepts = FS_GEN.generateThumbnailConcepts(p);
      th.selectedConceptIndex = 0;
      if (!th.overlayText.trim()) th.overlayText = th.concepts[0].overlay;
      th.customPrompt = '';
      ctx.touch();
      ctx.rerender();
      toast('Generated 3 thumbnail concepts', 'ok');
    });

    el.querySelectorAll('[data-pick-concept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.pickConcept);
        th.selectedConceptIndex = idx;
        if (th.concepts[idx] && th.concepts[idx].overlay) th.overlayText = th.concepts[idx].overlay;
        th.customPrompt = '';
        ctx.touch();
        ctx.rerender();
        toast('Concept selected', 'ok');
      });
    });

    el.querySelector('#th-prompt').addEventListener('input', (e) => { th.customPrompt = e.target.value; ctx.touch(); });
    el.querySelector('#th-reset-prompt').addEventListener('click', () => { th.customPrompt = ''; ctx.touch(); ctx.rerender(); });
    el.querySelector('#th-copy-prompt').addEventListener('click', () => copyWithToast(el.querySelector('#th-prompt').value, 'Thumbnail prompt copied'));
  }

  /* =========================================================
     MODULE 10: YOUTUBE PUBLISHER
     ========================================================= */
  function renderPublisher(el, ctx) {
    const p = ctx.project;
    const progress = getProjectProgress(p);
    const pub = p.publisher;
    const checkedCount = (pub.checklist || []).filter((c) => c.done).length;
    const titleLen = (pub.selectedTitle || p.title || '').length;
    const tagsLen = (pub.tags || '').length;

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 10 • Metadata & Upload Prep',
        title: 'YouTube Publisher',
        subtitle: 'SEO titles, descriptions with chapters, hashtags, tags, pinned comments, and a practical pre-publish checklist.',
        actionsHtml: `<button type="button" class="btn btn-primary btn-sm" id="pub-gen">${icon('sparkles', 15)} Auto-Build Publish Kit</button>`
      })}
      ${pipelineStrip('publisher', progress)}

      <section class="card mb-3">
        <div class="section-head">
          <h2 class="section-title">SEO Title & Description</h2>
          <span class="badge ${titleLen > 70 ? 'badge-amber' : 'badge-ok'}" id="pub-title-len">${titleLen}/100 chars</span>
        </div>
        <label class="field mb-2">
          <span class="field-label">Final Upload Title <button type="button" class="btn btn-ghost btn-sm" style="min-height:26px;padding:0 6px;" id="pub-copy-title">${icon('copy', 13)} Copy</button></span>
          <input type="text" class="input" id="pub-title" value="${esc(pub.selectedTitle || p.title)}">
          <span class="field-hint">Mobile feeds truncate around ~45–60 characters — front-load the curiosity hook.</span>
        </label>
        ${pub.seoTitles.length ? `
          <div class="row-wrap mb-3">
            ${pub.seoTitles.map((t) => `<button type="button" class="tag-pill" style="cursor:pointer;" data-pub-title="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        ` : ''}

        <label class="field">
          <span class="field-label">Description <button type="button" class="btn btn-ghost btn-sm" style="min-height:26px;padding:0 6px;" id="pub-copy-desc">${icon('copy', 13)} Copy</button></span>
          <textarea class="textarea textarea-lg" id="pub-desc" placeholder="Write a sharp first 2 lines + chapters + sources + hashtags">${esc(pub.description)}</textarea>
        </label>
      </section>

      <section class="card mb-3">
        <div class="form-grid cols-2">
          <label class="field">
            <span class="field-label">Hashtags (3–5 max) <button type="button" class="btn btn-ghost btn-sm" style="min-height:26px;padding:0 6px;" id="pub-copy-hash">${icon('copy', 13)} Copy</button></span>
            <input type="text" class="input" id="pub-hash" value="${esc(pub.hashtags)}" placeholder="#Shorts #Topic #Facts">
          </label>
          <label class="field">
            <span class="field-label">Tags (<span id="pub-tags-len">${tagsLen}</span>/500) <button type="button" class="btn btn-ghost btn-sm" style="min-height:26px;padding:0 6px;" id="pub-copy-tags">${icon('copy', 13)} Copy</button></span>
            <input type="text" class="input" id="pub-tags" value="${esc(pub.tags)}" placeholder="comma, separated, keywords">
          </label>
        </div>

        <div class="divider"></div>
        <div class="section-head">
          <h3 class="section-title">Pinned Comment Options</h3>
          <button type="button" class="btn btn-sm btn-info" id="pub-copy-comment">${icon('copy', 14)} Copy Active</button>
        </div>
        ${pub.pinnedComments.length ? `
          <div class="stack">
            ${pub.pinnedComments.map((c, i) => `
              <div class="option-card ${i === pub.selectedCommentIndex ? 'selected' : ''}">
                <div class="row-between">
                  <span class="badge ${i === pub.selectedCommentIndex ? 'badge-amber' : ''}">Option ${i + 1}</span>
                  <button type="button" class="btn btn-sm ${i === pub.selectedCommentIndex ? 'btn-soft' : ''}" data-pick-comment="${i}">${i === pub.selectedCommentIndex ? 'Selected' : 'Use'}</button>
                </div>
                <textarea class="textarea" style="min-height:58px;" data-edit-comment="${i}">${esc(c)}</textarea>
              </div>
            `).join('')}
          </div>
        ` : `<p class="text-xs muted">Tap “Auto-Build Publish Kit” to generate comment starters.</p>`}
      </section>

      <section class="card">
        <div class="section-head">
          <h2 class="section-title">Publishing Checklist</h2>
          <span class="badge ${checkedCount === pub.checklist.length ? 'badge-ok' : 'badge-amber'}">${checkedCount}/${pub.checklist.length} done</span>
        </div>
        <div class="stack">
          ${pub.checklist.map((item, i) => `
            <label class="check-item ${item.done ? 'checked' : ''}">
              <input type="checkbox" data-pub-check="${i}" ${item.done ? 'checked' : ''}>
              <div>
                <div class="check-title">${esc(item.title)}</div>
                <div class="check-desc">${esc(item.desc)}</div>
              </div>
            </label>
          `).join('')}
        </div>
      </section>
    `;

    el.querySelector('#pub-gen').addEventListener('click', () => {
      const pack = FS_GEN.generatePublisherPack(p);
      pub.seoTitles = pack.seoTitles;
      pub.selectedTitle = pack.selectedTitle;
      pub.description = pack.description;
      pub.hashtags = pack.hashtags;
      pub.tags = pack.tags;
      pub.pinnedComments = pack.pinnedComments;
      pub.selectedCommentIndex = 0;
      ctx.touch();
      ctx.rerender();
      toast('Publish metadata generated', 'ok');
    });

    el.querySelector('#pub-title').addEventListener('input', (e) => {
      pub.selectedTitle = e.target.value;
      el.querySelector('#pub-title-len').textContent = `${e.target.value.length}/100 chars`;
      ctx.touch();
    });
    el.querySelectorAll('[data-pub-title]').forEach((btn) => {
      btn.addEventListener('click', () => { pub.selectedTitle = btn.dataset.pubTitle; ctx.touch(); ctx.rerender(); });
    });
    el.querySelector('#pub-desc').addEventListener('input', (e) => { pub.description = e.target.value; ctx.touch(); });
    el.querySelector('#pub-hash').addEventListener('input', (e) => { pub.hashtags = e.target.value; ctx.touch(); });
    el.querySelector('#pub-tags').addEventListener('input', (e) => {
      pub.tags = e.target.value;
      el.querySelector('#pub-tags-len').textContent = e.target.value.length;
      ctx.touch();
    });

    el.querySelector('#pub-copy-title').addEventListener('click', () => copyWithToast(pub.selectedTitle || p.title, 'Title copied'));
    el.querySelector('#pub-copy-desc').addEventListener('click', () => copyWithToast(pub.description, 'Description copied'));
    el.querySelector('#pub-copy-hash').addEventListener('click', () => copyWithToast(pub.hashtags, 'Hashtags copied'));
    el.querySelector('#pub-copy-tags').addEventListener('click', () => copyWithToast(pub.tags, 'Tags copied'));
    el.querySelector('#pub-copy-comment').addEventListener('click', () => copyWithToast(pub.pinnedComments[pub.selectedCommentIndex] || pub.pinnedComments[0] || '', 'Pinned comment copied'));

    el.querySelectorAll('[data-pick-comment]').forEach((btn) => {
      btn.addEventListener('click', () => { pub.selectedCommentIndex = Number(btn.dataset.pickComment); ctx.touch(); ctx.rerender(); });
    });
    el.querySelectorAll('[data-edit-comment]').forEach((ta) => {
      ta.addEventListener('input', () => { pub.pinnedComments[Number(ta.dataset.editComment)] = ta.value; ctx.touch(); });
    });
    el.querySelectorAll('[data-pub-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        pub.checklist[Number(chk.dataset.pubCheck)].done = chk.checked;
        ctx.touch();
        ctx.rerender();
      });
    });
  }

  /* =========================================================
     MODULE 11: PROJECT LIBRARY
     ========================================================= */
  let libFilter = 'all';
  let libSearch = '';

  function renderLibrary(el, ctx) {
    const usage = FS_STORAGE.getLocalStorageUsage();
    const filtered = ctx.state.projects
      .filter((proj) => libFilter === 'all' || proj.format === libFilter)
      .filter((proj) => !libSearch.trim() || `${proj.title} ${proj.topic} ${proj.niche}`.toLowerCase().includes(libSearch.toLowerCase()))
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    el.innerHTML = `
      ${viewHeader({
        kicker: 'Module 11 • Projects & Backups',
        title: 'Project Library',
        subtitle: 'Create, rename, duplicate, delete, import/export JSON backups, and download complete Markdown or plain-text production packages.',
        actionsHtml: `<button type="button" class="btn btn-primary btn-sm" id="lib-new">${icon('plus', 15)} New Project</button>`
      })}

      <section class="card mb-3">
        <div class="stats-row mb-3">
          <div class="stat-box">
            <div class="stat-val">${ctx.state.projects.length}</div>
            <div class="stat-lbl">Saved Projects</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${usage.kb} KB</div>
            <div class="stat-lbl">Text Storage (~5MB cap)</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" id="lib-idb-count">…</div>
            <div class="stat-lbl">Media Files (IDB)</div>
          </div>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm btn-soft" id="lib-import-json">${icon('upload', 15)} Import JSON</button>
          <button type="button" class="btn btn-sm" id="lib-export-all">${icon('download', 15)} Backup All (.json)</button>
          <button type="button" class="btn btn-sm" id="lib-load-demo">Load Sample Project</button>
        </div>
      </section>

      <section class="card">
        <div class="row-wrap mb-3">
          <input type="search" class="input" id="lib-search" style="flex:1;min-width:180px;" placeholder="Search projects…" value="${esc(libSearch)}">
          <div class="seg-tabs" style="flex:0 0 auto;">
            <button type="button" class="seg-tab ${libFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
            <button type="button" class="seg-tab ${libFilter === 'shorts' ? 'active' : ''}" data-filter="shorts">Shorts</button>
            <button type="button" class="seg-tab ${libFilter === 'long' ? 'active' : ''}" data-filter="long">Long</button>
          </div>
        </div>

        ${filtered.length ? `
          <div class="stack">
            ${filtered.map((proj) => {
              const pr = getProjectProgress(proj);
              const isActive = proj.id === ctx.project.id;
              return `
                <article class="proj-card ${isActive ? 'active' : ''}">
                  <div class="row-between">
                    <div class="row-wrap">
                      ${isActive ? '<span class="badge badge-amber">Active</span>' : ''}
                      <span class="badge">${proj.format === 'shorts' ? 'Shorts 9:16' : 'Long 16:9'}</span>
                      <span class="badge">${proj.language === 'fil' ? 'FIL' : 'EN'}</span>
                    </div>
                    <span class="mono text-xs muted">${pr.percent}% ready</span>
                  </div>
                  <div>
                    <div style="font-weight:800;font-size:15.5px;">${esc(proj.title)}</div>
                    <div class="text-xs muted mt-1">${esc(proj.topic || proj.niche || 'No topic yet')} • ${proj.scenes.length} scenes • Updated ${new Date(proj.updatedAt || Date.now()).toLocaleDateString()}</div>
                  </div>
                  <div class="progress-track" style="height:5px;"><div class="progress-fill" style="width:${pr.percent}%"></div></div>
                  <div class="row-wrap">
                    <button type="button" class="btn btn-sm ${isActive ? 'btn-soft' : 'btn-primary'}" data-lib-open="${esc(proj.id)}">${isActive ? 'Open Studio' : 'Switch'}</button>
                    <button type="button" class="btn btn-sm" data-lib-rename="${esc(proj.id)}">${icon('edit', 13)} Rename</button>
                    <button type="button" class="btn btn-sm" data-lib-dup="${esc(proj.id)}">${icon('duplicate', 13)} Duplicate</button>
                    <button type="button" class="btn btn-sm btn-info" data-lib-md="${esc(proj.id)}">.md</button>
                    <button type="button" class="btn btn-sm" data-lib-txt="${esc(proj.id)}">.txt</button>
                    <button type="button" class="btn btn-sm" data-lib-json="${esc(proj.id)}">.json</button>
                    <button type="button" class="btn btn-icon-sm btn-danger" data-lib-del="${esc(proj.id)}" aria-label="Delete project">${icon('trash', 14)}</button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-icon">${icon('folder', 22)}</div>
            <div class="empty-title">No matching projects</div>
            <div class="empty-desc">Try clearing your search or create a fresh faceless video project.</div>
          </div>
        `}
      </section>
    `;

    FS_STORAGE.countMediaBlobs().then((n) => {
      const target = el.querySelector('#lib-idb-count');
      if (target) target.textContent = String(n);
    });

    el.querySelector('#lib-new').addEventListener('click', () => ctx.openNewProjectModal());
    el.querySelector('#lib-import-json').addEventListener('click', () => document.getElementById('global-json-import').click());
    el.querySelector('#lib-export-all').addEventListener('click', () => {
      FS_EXPORT.exportAllBackupJson(ctx.state.projects);
      toast('Full backup (.json) downloaded', 'ok');
    });
    el.querySelector('#lib-load-demo').addEventListener('click', () => {
      const demo = FS_DATA.createDemoProject();
      demo.id = FS_DATA.uid('proj');
      demo.title = `${demo.title} (Sample)`;
      ctx.state.projects.unshift(demo);
      ctx.state.activeProjectId = demo.id;
      ctx.saveNow();
      ctx.rerender();
      toast('Loaded sample project', 'ok');
    });

    el.querySelector('#lib-search').addEventListener('input', (e) => {
      libSearch = e.target.value;
      ctx.rerender();
      const s = el.querySelector('#lib-search');
      if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
    });
    el.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => { libFilter = btn.dataset.filter; ctx.rerender(); });
    });

    el.querySelectorAll('[data-lib-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.switchProject(btn.dataset.libOpen);
        ctx.navigate('dashboard');
      });
    });

    el.querySelectorAll('[data-lib-rename]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libRename);
        if (!proj) return;
        openModal({
          title: 'Rename Project',
          bodyHtml: `<label class="field"><span class="field-label">New Title</span><input type="text" class="input" id="rn-input" value="${esc(proj.title)}"></label>`,
          footerHtml: `<button type="button" class="btn" id="rn-cancel">Cancel</button><button type="button" class="btn btn-primary" id="rn-save">Save Name</button>`,
          onMount: (panel) => {
            const inp = panel.querySelector('#rn-input');
            inp.focus(); inp.select();
            panel.querySelector('#rn-cancel').addEventListener('click', closeModal);
            panel.querySelector('#rn-save').addEventListener('click', () => {
              const val = inp.value.trim();
              if (!val) { toast('Title cannot be empty.', 'error'); return; }
              proj.title = val;
              proj.updatedAt = new Date().toISOString();
              closeModal();
              ctx.saveNow();
              ctx.updateTopbar();
              ctx.rerender();
              toast('Project renamed', 'ok');
            });
          }
        });
      });
    });

    el.querySelectorAll('[data-lib-dup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libDup);
        if (!proj) return;
        const copy = JSON.parse(JSON.stringify(proj));
        copy.id = FS_DATA.uid('proj');
        copy.title = `${proj.title} (Copy)`;
        copy.createdAt = new Date().toISOString();
        copy.updatedAt = copy.createdAt;
        // Clear binary links since blobs aren't duplicated
        copy.visuals.referenceAssets = [];
        copy.voice.audioAssets = [];
        copy.sound.assets = (copy.sound.assets || []).filter((a) => !a.hasBlob);
        ctx.state.projects.unshift(copy);
        ctx.state.activeProjectId = copy.id;
        ctx.saveNow();
        ctx.updateTopbar();
        ctx.rerender();
        toast('Project duplicated', 'ok');
      });
    });

    el.querySelectorAll('[data-lib-md]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libMd);
        if (proj) { FS_EXPORT.exportMarkdownPackage(proj); toast('Markdown package downloaded', 'ok'); }
      });
    });
    el.querySelectorAll('[data-lib-txt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libTxt);
        if (proj) { FS_EXPORT.exportTextPackage(proj); toast('Plain text package downloaded', 'ok'); }
      });
    });
    el.querySelectorAll('[data-lib-json]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libJson);
        if (proj) { FS_EXPORT.exportProjectJson(proj); toast('Project JSON downloaded', 'ok'); }
      });
    });

    el.querySelectorAll('[data-lib-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = ctx.state.projects.find((x) => x.id === btn.dataset.libDel);
        if (!proj) return;
        confirmDialog({
          title: 'Delete project?',
          message: `Permanently delete "${proj.title}" from this browser? Consider exporting JSON first.`,
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: () => {
            ctx.state.projects = ctx.state.projects.filter((x) => x.id !== proj.id);
            if (!ctx.state.projects.length) {
              const blank = FS_DATA.createEmptyProject({ title: 'New Faceless Video' });
              ctx.state.projects.push(blank);
            }
            if (ctx.state.activeProjectId === proj.id) {
              ctx.state.activeProjectId = ctx.state.projects[0].id;
            }
            ctx.saveNow();
            ctx.updateTopbar();
            ctx.rerender();
            toast('Project deleted', 'info');
          }
        });
      });
    });
  }

  return { renderVoice, renderSound, renderEditing, renderThumbnail, renderPublisher, renderLibrary };
})();
