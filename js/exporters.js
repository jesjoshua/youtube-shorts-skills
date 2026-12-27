/* =========================================================
   FACELESS STUDIO AI — Exporters & Clipboard Helpers
   Markdown (.md), Plain Text (.txt), Editing Guide & JSON
   ========================================================= */
window.FS_EXPORT = (() => {
  'use strict';

  function slugify(str) {
    return (str || 'faceless-project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'faceless-project';
  }

  function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  async function copyText(text) {
    const value = String(text || '');
    if (!value) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function buildFullPackageMarkdown(project) {
    const timeline = FS_GEN.getSceneTimeline(project.scenes);
    const totalDur = timeline.length ? timeline[timeline.length - 1].end : project.duration;
    const styleObj = FS_DATA.VISUAL_STYLES.find((s) => s.id === project.consistency.styleId) || FS_DATA.VISUAL_STYLES[0];
    const mood = FS_DATA.MUSIC_CATALOG.find((m) => m.id === project.sound.selectedMusicMoodId) || FS_DATA.MUSIC_CATALOG[0];

    const out = [
      `# ${project.title} — Production Package`,
      `> Exported from **Faceless Studio AI** on ${new Date().toLocaleDateString()}`,
      ``,
      `## 1. Project Overview`,
      `- **Niche:** ${project.niche || '—'}`,
      `- **Topic:** ${project.topic || '—'}`,
      `- **Audience:** ${project.audience || '—'}`,
      `- **Format:** ${project.format === 'shorts' ? 'YouTube Shorts (9:16)' : 'Long-form (16:9)'}`,
      `- **Target Duration:** ${project.duration}s (Planned timeline: ${totalDur}s)`,
      `- **Language:** ${project.language === 'fil' ? 'Filipino / Taglish' : 'English'}`,
      `- **Tone:** ${project.tone || '—'}`,
      ``,
      `## 2. Saved Ideas`,
      ...(project.ideas.saved.length
        ? project.ideas.saved.map((i, idx) => `${idx + 1}. **${i.title}** (${i.angle || 'Idea'})\n   - Stakes: ${i.stakes || '—'}\n   - Big Question: ${i.bigQuestion || '—'}\n   - Twist: ${i.twist || '—'}\n   - Payoff: ${i.payoff || '—'}`)
        : [`_(No saved ideas yet.)_`]),
      ``,
      `## 3. Script`,
      `- **Selected Title:** ${project.script.selectedTitle || project.title}`,
      `- **Hook Options:**`,
      ...(project.script.hooks.length
        ? project.script.hooks.map((h, i) => `  ${i + 1}. [${h.label}] ${h.text}${i === project.script.selectedHookIndex ? ' ✅' : ''}`)
        : [`  _(None saved)_`]),
      ``,
      `### Full Narration`,
      project.script.fullText || '_(No narration written yet.)_',
      ``,
      `## 4. Visual Consistency Sheet`,
      `- **Style:** ${styleObj.label}`,
      `- **Aspect Ratio:** ${project.visuals.aspectRatio}`,
      `- **Palette:** ${project.consistency.palette || '—'}`,
      `- **Character / Subject:** ${project.consistency.character || '—'}`,
      `- **Location:** ${project.consistency.location || '—'}`,
      `- **Lighting:** ${project.consistency.lighting || '—'}`,
      `- **Camera Look:** ${project.consistency.cameraLook || '—'}`,
      `- **Negative Prompt:** ${project.consistency.negativePrompt || '—'}`,
      ``,
      `## 5. Storyboard & Visual Prompts`,
      ``
    ];

    if (!timeline.length) {
      out.push(`_(No scenes created yet.)_`, ``);
    } else {
      timeline.forEach((item) => {
        const s = item.scene;
        out.push(
          `### Scene ${item.index + 1} (${FS_GEN.formatTimecode(item.start)}–${FS_GEN.formatTimecode(item.end)}, ${item.duration}s) • ${FS_DATA.BEAT_META[s.beat]?.label || s.beat}`,
          `- **Narration:** ${s.narration || '—'}`,
          `- **Visual Description:** ${s.visual || '—'}`,
          `- **Camera:** ${s.camera || '—'} | **Transition:** ${s.transition || '—'}`,
          `- **On-Screen Text:** ${s.onScreenText || '—'}`,
          `- **Stock Keywords:** ${s.stockKeywords || FS_GEN.buildStockKeywords(project, s.narration)}`,
          ``,
          `**Image Prompt:**`,
          '```',
          FS_GEN.buildImagePrompt(project, s),
          '```',
          ``,
          `**Video Prompt:**`,
          '```',
          FS_GEN.buildVideoPrompt(project, s),
          '```',
          ``
        );
      });
    }

    out.push(
      `## 6. Voice Direction`,
      `- **Style:** ${project.voice.style}`,
      `- **Emotion:** ${project.voice.emotion}`,
      `- **Pace:** ${project.voice.pace} (~${project.voice.targetWpm} WPM)`,
      `- **Notes:** ${project.voice.directionNotes || '—'}`,
      `- **Attached Audio Metadata:** ${project.voice.audioAssets.length} file(s) (stored locally in browser IndexedDB, not embedded in Markdown).`,
      ``,
      `## 7. Sound Plan`,
      `- **Music Mood:** ${mood.mood} (${mood.bpm})`,
      `- **Track Name / Note:** ${project.sound.bgmTrackName || 'Pick from ' + mood.source}`,
      `- **Mix Level:** ${project.sound.musicVolumeDb}`,
      `- **Search Keywords:** ${mood.keywords}`,
      ``,
      `## 8. Editing Guide (CapCut-Ready)`,
      FS_GEN.buildEditingGuideMarkdown(project).split('\n').slice(2).join('\n'),
      ``,
      `## 9. Thumbnail Brief`,
      `- **Overlay Text:** ${project.thumbnail.overlayText || '—'}`,
      `- **Aspect Ratio:** ${project.thumbnail.ratio}`,
      `- **Layout:** ${project.thumbnail.layout}`,
      `**Thumbnail Image Prompt:**`,
      '```',
      project.thumbnail.customPrompt || FS_GEN.buildThumbnailPrompt(project),
      '```',
      ``,
      `## 10. YouTube Publisher Kit`,
      `- **SEO Title:** ${project.publisher.selectedTitle || project.title}`,
      `- **Hashtags:** ${project.publisher.hashtags || '—'}`,
      `- **Tags:** ${project.publisher.tags || '—'}`,
      ``,
      `### Description`,
      project.publisher.description || '—',
      ``,
      `### Pinned Comment`,
      project.publisher.pinnedComments[project.publisher.selectedCommentIndex] || project.publisher.pinnedComments[0] || '—',
      ``,
      `### Publishing Checklist`,
      ...project.publisher.checklist.map((c) => `- [${c.done ? 'x' : ' '}] ${c.title}`)
    );

    return out.join('\n');
  }

  function markdownToPlainText(md) {
    return String(md || '')
      .replace(/^```.*$/gm, '----------------------------------------')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/_(.*?)_/g, '$1')
      .replace(/^>\s*/gm, '');
  }

  function exportProjectJson(project) {
    const payload = {
      app: 'Faceless Studio AI',
      schemaVersion: FS_DATA.SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      project
    };
    downloadFile(`${slugify(project.title)}.faceless.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  }

  function exportAllBackupJson(projects) {
    const payload = {
      app: 'Faceless Studio AI',
      schemaVersion: FS_DATA.SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      projects
    };
    downloadFile(`faceless-studio-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  }

  function exportMarkdownPackage(project) {
    downloadFile(`${slugify(project.title)}-production-package.md`, buildFullPackageMarkdown(project), 'text/markdown;charset=utf-8');
  }

  function exportTextPackage(project) {
    const txt = markdownToPlainText(buildFullPackageMarkdown(project));
    downloadFile(`${slugify(project.title)}-production-package.txt`, txt, 'text/plain;charset=utf-8');
  }

  function exportEditingGuide(project, asText = false) {
    const md = FS_GEN.buildEditingGuideMarkdown(project);
    if (asText) {
      downloadFile(`${slugify(project.title)}-capcut-guide.txt`, markdownToPlainText(md), 'text/plain;charset=utf-8');
    } else {
      downloadFile(`${slugify(project.title)}-capcut-guide.md`, md, 'text/markdown;charset=utf-8');
    }
  }

  return {
    slugify,
    downloadFile,
    copyText,
    buildFullPackageMarkdown,
    markdownToPlainText,
    exportProjectJson,
    exportAllBackupJson,
    exportMarkdownPackage,
    exportTextPackage,
    exportEditingGuide
  };
})();
