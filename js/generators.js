/* =========================================================
   FACELESS STUDIO AI — Local Template & Workflow Engines
   Honest, zero-API, rule-based generators (EN & Filipino)
   ========================================================= */
window.FS_GEN = (() => {
  'use strict';

  function cleanTopic(raw) {
    return (raw || '').trim().replace(/\s+/g, ' ');
  }

  function estimateWords(text) {
    const words = (text || '').trim().split(/\s+/).filter(Boolean);
    return words.length;
  }

  function estimateSeconds(text, language = 'en') {
    const wpm = language === 'fil' ? 135 : 150;
    const words = estimateWords(text);
    if (!words) return 0;
    return Math.max(1, Math.round((words / wpm) * 60));
  }

  function targetWordRange(durationSec, language = 'en') {
    const wpm = language === 'fil' ? 135 : 150;
    const ideal = Math.max(20, Math.round((durationSec / 60) * wpm));
    return { ideal, min: Math.round(ideal * 0.85), max: Math.round(ideal * 1.12), wpm };
  }

  function formatTimecode(totalSec) {
    const s = Math.max(0, Math.round(totalSec || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function fillTemplate(template, vars = {}) {
    return String(template || '').replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const val = vars[key];
      return val !== undefined && val !== null && String(val).trim() !== '' ? String(val) : `[${key}]`;
    });
  }

  /* ---------- Module 2: Local Idea Generator ---------- */
  function generateIdeas({ topic, niche, audience, format, duration, language }) {
    const t = cleanTopic(topic) || (language === 'fil' ? 'isang pang-araw-araw na misteryo' : 'an everyday hidden mechanism');
    const aud = cleanTopic(audience) || (language === 'fil' ? 'mga Pilipino sa mobile' : 'curious mobile viewers');
    const fmt = format === 'long' ? 'Long-form' : 'Shorts';

    if (language === 'fil') {
      return [
        {
          id: FS_DATA.uid('idea'),
          title: `Bakit Hindi Napapansin ng Karamihan ang Totoo sa ${t}`,
          angle: 'Hidden Truth • Curiosity Gap',
          stakes: `Direktang nakakaapekto ito sa oras o pera ng ${aud}, pero madalas itong ipinapaliwanag nang mali.`,
          bigQuestion: `Ano ba talaga ang nangyayari sa likod ng ${t} kapag hindi ka nakatingin?`,
          twist: 'Akala natin kasalanan ito ng isang bagay lang — pero mas simple ang tunay na ugat.',
          payoff: `Isang malinaw at praktikal na paraan para makita agad ng ${aud} ang kaibahan.`
        },
        {
          id: FS_DATA.uid('idea'),
          title: `Ang Totoong Pagkakaiba: Mura vs Mahal na ${t}`,
          angle: 'Contrast • Side-by-Side',
          stakes: `Sayang ang gastos kapag hindi mo alam kung ano ang totoong sukatan sa ${t}.`,
          bigQuestion: 'Alin ang sulit at alin ang marketing lang?',
          twist: 'Hindi laging ang pinakamahal ang panalo sa totoong gamit.',
          payoff: '3-puntong mabilis na check bago ka magdesisyon.'
        },
        {
          id: FS_DATA.uid('idea'),
          title: `3 Segundo Lang: Paano Mo Malalaman Kung Mali ang ${t}`,
          angle: 'Practical Test • Stakes',
          stakes: 'Kahit maliit na pagkakamali lang, puwedeng lumaki ang hassle o gastos pagtagal.',
          bigQuestion: 'Paano mo mapapansin ang warning sign nang walang mamahaling gamit?',
          twist: 'Ang pinakamalaking clue ay nasa detalyeng madalas balewalain.',
          payoff: 'Agarang checklist na puwedeng gawin gamit lang ang phone o mata.'
        },
        {
          id: FS_DATA.uid('idea'),
          title: `Mula Problema Hanggang Solusyon: ${t} (${fmt})`,
          angle: 'Mini Case Study • Before/After',
          stakes: `Bakit marami sa ${aud} ang nahihirapan pa rin sa ${t}?`,
          bigQuestion: 'Ano ang nagpabago ng resulta nang walang dagdag na budget?',
          twist: 'Hindi kailangan ng bagong app o mamahaling setup — kailangan lang baguhin ang pagkakasunod.',
          payoff: 'Malinaw na step-by-step na takeaway bago matapos ang video.'
        },
        {
          id: FS_DATA.uid('idea'),
          title: `Akala Ko Totoo Dati: Ang Myth Tungkol sa ${t}`,
          angle: 'Myth vs Reality • Head Fake',
          stakes: 'Maraming lumang payo online ang paulit-ulit na isinshare kahit luma o mali na.',
          bigQuestion: `Aling paniniwala tungkol sa ${t} ang kailangan na nating i-update?`,
          twist: 'May maliit na parte ng myth na totoo — pero iba na ang konteksto ngayon.',
          payoff: 'Malinaw na buod na puwede mong i-verify agad sa mapagkakatiwalaang source.'
        }
      ];
    }

    return [
      {
        id: FS_DATA.uid('idea'),
        title: `What Most People Miss About ${t}`,
        angle: 'Hidden Mechanism • Curiosity Gap',
        stakes: `It quietly affects ${aud} every day, yet almost nobody explains the real cause clearly.`,
        bigQuestion: `What is actually happening behind the scenes with ${t}?`,
        twist: 'The common explanation sounds right — until you check the one detail that flips it.',
        payoff: 'A crisp, verifiable takeaway viewers can spot immediately.'
      },
      {
        id: FS_DATA.uid('idea'),
        title: `Cheap vs. Expensive ${t}: What Actually Changes?`,
        angle: 'Contrast • Risk vs. Reward',
        stakes: 'Spending more does not always guarantee a better result if you watch the wrong metric.',
        bigQuestion: 'Where does the extra money actually go?',
        twist: 'In real daily use, the middle option often beats the hype.',
        payoff: 'A fast 3-point filter for judging quality before you spend.'
      },
      {
        id: FS_DATA.uid('idea'),
        title: `The Warning Sign Everyone Ignores in ${t}`,
        angle: 'Stakes • Pattern Change',
        stakes: 'Small ignored signals turn into bigger costs or headaches later.',
        bigQuestion: 'Which tiny clue tells you something is wrong before it breaks?',
        twist: 'It usually looks harmless at first — that is why people walk past it.',
        payoff: 'A quick 3-second check anyone can do with zero special gear.'
      },
      {
        id: FS_DATA.uid('idea'),
        title: `How ${t} Really Works in ${duration} Seconds`,
        angle: 'Visual Explainer • Fast Pace',
        stakes: `Understanding ${t} saves ${aud} time, confusion, and bad advice.`,
        bigQuestion: 'Can we strip away the jargon and explain it visually?',
        twist: 'Once you see the simple loop, the whole problem makes sense instantly.',
        payoff: 'One memorable analogy viewers will repeat to a friend.'
      },
      {
        id: FS_DATA.uid('idea'),
        title: `Why Old Advice About ${t} Backfires Now`,
        angle: 'Head Fake • Updated Reality',
        stakes: `Viral tips repeat outdated habits that no longer fit how ${t} works today.`,
        bigQuestion: 'Which popular rule actually hurts results instead of helping?',
        twist: 'The advice used to make sense years ago — the environment changed.',
        payoff: 'The modern replacement habit you can apply right away.'
      }
    ];
  }

  /* ---------- Module 3: Title, Hooks & Script Drafts ---------- */
  function generateTitles(project) {
    const topic = cleanTopic(project.topic || project.title) || 'this topic';
    const isFil = project.language === 'fil';
    if (isFil) {
      return [
        `Bakit Mali ang Alam ng Karamihan sa ${topic}`,
        `Ang Totoong Nangyayari sa ${topic}`,
        `Wag Mong Balewalain Ito Tungkol sa ${topic}`,
        `${topic}: Mura vs Sulit — Ano ang Totoo?`,
        `3-Second Check Bago Ka Magdesisyon sa ${topic}`
      ];
    }
    return [
      `What Most People Miss About ${topic}`,
      `Why ${topic} Rarely Works the Way You Think`,
      `The Quiet Warning Sign Inside ${topic}`,
      `${topic}: The Real Reason Results Change`,
      `Before You Ignore ${topic}, Watch This`
    ];
  }

  function generateHooks(project) {
    const topic = cleanTopic(project.topic || project.title) || (project.language === 'fil' ? 'ito' : 'this');
    if (project.language === 'fil') {
      return [
        {
          label: 'Curiosity Gap',
          text: `Akala ng karamihan simple lang ang ${topic} — pero may isang detalye sa loob na halos walang pumapansin.`
        },
        {
          label: 'Bold Contrast',
          text: `Dalawang tao, parehong ${topic}. Bakit magkaibang-magkaiba ang resulta nila?`
        },
        {
          label: 'Practical Stakes',
          text: `Bago ka ulit magtiwala sa lumang payo tungkol sa ${topic}, subukan muna itong simpleng check.`
        }
      ];
    }
    return [
      {
        label: 'Curiosity Gap',
        text: `Most people look right at ${topic} — and still miss the one detail that changes everything.`
      },
      {
        label: 'Bold Contrast',
        text: `Two setups, same ${topic}. Why does one work smoothly while the other quietly fails?`
      },
      {
        label: 'Practical Stakes',
        text: `Before you spend another minute guessing about ${topic}, check this one signal first.`
      }
    ];
  }

  function generateScriptDraft(project) {
    const topic = cleanTopic(project.topic || project.title) || (project.language === 'fil' ? 'ang paksang ito' : 'this topic');
    const aud = cleanTopic(project.audience) || (project.language === 'fil' ? 'ikaw' : 'you');
    const hooks = generateHooks(project);
    const chosenHook = hooks[project.script.selectedHookIndex] || hooks[0];
    const isLong = project.format === 'long';

    let sections;
    if (project.language === 'fil') {
      sections = {
        hook: chosenHook.text,
        stakes: isLong
          ? `Para sa ${aud}, madaling isipin na okay na ang karaniwang paraan sa ${topic}. Pero kapag inulit-ulit mo ito araw-araw, unti-unting naiipon ang sayang na oras, gastos, o stress. Sa video na ito, hihimayin natin ang totoo — walang hype, puro malinaw na ebidensya. [VERIFY specific facts]`
          : `Karamihan sa atin ginagawa lang ang nakasanayan sa ${topic}, pero hindi natin napapansin ang maliit na epekto nito sa oras o gastos.`,
        development: isLong
          ? `Ganito talaga gumagana ang ${topic}: may tatlong magkakaugnay na bahagi — ang setup, ang totoong bottleneck, at ang resulta na nakikita mo sa dulo. Kapag isa lang sa mga iyon ang mali, mukhang maayos sa simula pero mabilis bumagsak sa totoong gamit. [INSERT verified example or data point]`
          : `Sa likod ng ${topic}, may simpleng prosesong gumagana kahit hindi halata sa unang tingin. [INSERT verified fact or number]`,
        rehook: 'Teka — ito ba ang pinakamalaking problema? Hindi pala. Mas nakakagulat ang pangalawang parte.',
        contrast: isLong
          ? `Ikumpara natin ang dalawang diskarte: ang luma ay umaasa sa hula o sikat na payo lang. Ang mas malinaw na paraan ay tumitingin muna sa totoong signal — dito lumalabas ang malaking pagkakaiba sa resulta. [VERIFY comparison details]`
          : `Ang karaniwang diskarte ay umaasa sa swerte. Ang mas matalinong paraan ay tumitingin agad sa totoong senyales.`,
        payoff: `Kaya sa susunod na makita mo ang ${topic}, tandaan lang ito: tingnan ang detalye bago ang hype. I-verify mo mismo gamit ang simpleng check na ito.`
      };
    } else {
      sections = {
        hook: chosenHook.text,
        stakes: isLong
          ? `For ${aud}, it is easy to accept the standard story about ${topic}. But repeat a small mistake every day and it adds up to wasted time, frustration, or money. Let’s break down what actually happens — without hype. [VERIFY key claim]`
          : `Most of us treat ${topic} as settled, never noticing the small hidden cost building underneath.`,
        development: isLong
          ? `Here is how ${topic} actually behaves step by step: first comes the surface trigger, then the hidden mechanism doing the heavy work, and finally the outcome you actually notice. Once you spot that middle step, the confusion disappears. [INSERT verified proof or source]`
          : `Beneath the surface of ${topic}, one simple mechanism quietly controls the outcome you see. [INSERT verified fact]`,
        rehook: 'Wait — does that explain the whole story? Not quite. Here is where the common assumption flips.',
        contrast: isLong
          ? `Compare the usual approach with the clearer one. The common habit reacts to noise or outdated rules. The better approach isolates the exact signal that matters before making a move. [VERIFY comparison]`
          : `Most people react to surface noise. The real difference shows up the moment you check the right signal.`,
        payoff: `So next time ${topic} comes up, skip the guesswork: check the underlying signal first, and you will see the real answer in seconds.`
      };
    }

    const fullText = [
      sections.hook,
      sections.stakes,
      sections.development,
      sections.rehook,
      sections.contrast,
      sections.payoff
    ].filter(Boolean).join('\n\n');

    return {
      titleOptions: generateTitles(project),
      hooks,
      sections,
      fullText
    };
  }

  /* Local filler-word tightener for quick script polish */
  function tightenScript(text) {
    if (!text) return '';
    let out = text
      // Remove typical slow intros
      .replace(/^\s*(hey guys|hello everyone|what'?s up guys|welcome back to (my|the) channel|kumusta mga ka-?\w+|hello mga kaibigan)[^.!?\n]*[.!?]?\s*/i, '')
      // Remove generic outros
      .replace(/\s*(thanks for watching|thank you so much for watching|don'?t forget to like and subscribe|salamat sa panonood|wag kalimutang mag-subscribe)[^.!?\n]*[.!?]?\s*$/i, '')
      // Trim stacked filler phrases
      .replace(/\b(basically|actually|literally|just really|kind of|sort of|in order to)\b/gi, (m) => {
        const lower = m.toLowerCase();
        if (lower === 'in order to') return 'to';
        return '';
      })
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // Capitalize sentence starts that became lowercase after trim
    out = out.replace(/(^|[.!?]\s+|\n+)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
    return out;
  }

  /* ---------- Module 4: Auto Storyboard Splitter ---------- */
  function divideScriptIntoScenes(project) {
    const sections = project.script.sections || {};
    const orderedBeats = ['hook', 'stakes', 'development', 'rehook', 'contrast', 'payoff'];
    const targetDur = Math.max(15, Number(project.duration) || 45);
    const hasStructured = orderedBeats.some((b) => (sections[b] || '').trim().length > 0);

    let pieces = [];
    if (hasStructured && project.script.fullText.trim() === orderedBeats.map((b) => (sections[b] || '').trim()).filter(Boolean).join('\n\n')) {
      orderedBeats.forEach((beat) => {
        const txt = (sections[beat] || '').trim();
        if (!txt) return;
        // For long-form, split longer beats into digestible scenes (~25–35 words each)
        if (project.format === 'long' && estimateWords(txt) > 38) {
          const sents = txt.match(/[^.!?]+[.!?]*/g) || [txt];
          let buf = '';
          sents.forEach((s) => {
            if (estimateWords(buf + ' ' + s) > 34 && buf.trim()) {
              pieces.push({ beat, narration: buf.trim() });
              buf = s;
            } else {
              buf += (buf ? ' ' : '') + s.trim();
            }
          });
          if (buf.trim()) pieces.push({ beat, narration: buf.trim() });
        } else {
          pieces.push({ beat, narration: txt });
        }
      });
    } else {
      const source = (project.script.fullText || '').trim();
      if (!source) return [];
      const paras = source.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      let rawChunks = paras.length >= 3 ? paras : (source.match(/[^.!?]+[.!?]*/g) || [source]).map((s) => s.trim()).filter(Boolean);
      // Keep Shorts clean (max 10 scenes unless user adds manually)
      if (rawChunks.length > 10 && project.format === 'shorts') {
        const grouped = [];
        for (let i = 0; i < rawChunks.length; i += 2) {
          grouped.push([rawChunks[i], rawChunks[i + 1]].filter(Boolean).join(' '));
        }
        rawChunks = grouped;
      }
      pieces = rawChunks.map((narration, idx, arr) => {
        const ratio = arr.length <= 1 ? 0 : idx / (arr.length - 1);
        let beat = 'development';
        if (idx === 0) beat = 'hook';
        else if (idx === arr.length - 1) beat = 'payoff';
        else if (ratio < 0.25) beat = 'stakes';
        else if (ratio >= 0.45 && ratio <= 0.65) beat = 'rehook';
        else if (ratio > 0.65) beat = 'contrast';
        return { beat, narration };
      });
    }

    const totalWords = pieces.reduce((acc, pc) => acc + Math.max(1, estimateWords(pc.narration)), 0) || 1;
    const defaultVisualByBeat = {
      hook: 'Bold opening visual proof capturing the main subject immediately — zero slow fade-in.',
      stakes: 'Relatable everyday context showing why this moment matters right now.',
      development: 'Clear close-up or visual diagram illustrating how the mechanism works.',
      rehook: 'Pattern-interrupt shot: sudden angle shift, split contrast, or surprising detail.',
      contrast: 'Side-by-side comparison showing expected vs. actual outcome clearly.',
      payoff: 'Clean decisive closing shot that resolves the central question.'
    };
    const camByBeat = {
      hook: 'Slow push-in (dolly forward)',
      stakes: 'Handheld slight drift for realism',
      development: 'Smooth horizontal pan left-to-right',
      rehook: 'Quick whip-zoom punch on keyword',
      contrast: 'Static locked-off tension frame',
      payoff: 'Subtle pull-out reveal'
    };
    const transByBeat = {
      hook: 'Hard cut (clean)',
      stakes: 'J-cut (audio leads picture)',
      development: 'Match cut on shape/motion',
      rehook: 'Zoom punch / Whip transition',
      contrast: 'Quick flash fade (2–4 frames)',
      payoff: 'Dip to black (dramatic pause)'
    };

    return pieces.map((pc) => {
      const share = Math.max(1, estimateWords(pc.narration)) / totalWords;
      const dur = Math.max(2, Math.round(share * targetDur));
      const shortWords = pc.narration.replace(/\[.*?\]/g, '').trim().split(/\s+/).slice(0, 4).join(' ').replace(/[.,!?;:]+$/, '').toUpperCase();
      return {
        id: FS_DATA.uid('scn'),
        beat: pc.beat,
        duration: dur,
        narration: pc.narration,
        visual: defaultVisualByBeat[pc.beat] || defaultVisualByBeat.development,
        camera: camByBeat[pc.beat] || FS_DATA.CAMERA_MOVES[0],
        transition: transByBeat[pc.beat] || FS_DATA.TRANSITIONS[0],
        onScreenText: shortWords,
        imagePromptOverride: '',
        videoPromptOverride: '',
        stockKeywords: buildStockKeywords(project, pc.narration)
      };
    });
  }

  /* ---------- Module 5: Prompt Builders ---------- */
  function buildStockKeywords(project, text) {
    const stop = new Set(['the','and','for','that','this','with','you','your','are','from','what','when','why','how','not','but','into','about','just','very','more','than','most','only','even','they','their','there','have','has','will','would','could','should','ang','mga','hindi','lang','pero','para','kung','nang','dito','iyan','ito','yung','saan','bakit','paano','naman','kami','tayo','nila','natin','siya','kaya']);
    const combined = `${project.topic || ''} ${text || ''}`
      .toLowerCase()
      .replace(/\[.*?\]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w));
    const unique = [...new Set(combined)].slice(0, 5);
    return unique.join(' ') || 'dark moody minimal concept';
  }

  function buildImagePrompt(project, scene) {
    if (scene.imagePromptOverride && scene.imagePromptOverride.trim()) {
      return scene.imagePromptOverride.trim();
    }
    const c = project.consistency || {};
    const styleObj = FS_DATA.VISUAL_STYLES.find((s) => s.id === c.styleId) || FS_DATA.VISUAL_STYLES[0];
    const ratio = project.visuals.aspectRatio || (project.format === 'shorts' ? '9:16' : '16:9');
    return [
      `${scene.visual || 'Focused storytelling frame matching the narration'}.`,
      `Style: ${styleObj.prompt}.`,
      c.character ? `Subject/Character consistency: ${c.character}.` : '',
      c.location ? `Setting: ${c.location}.` : '',
      c.palette ? `Color palette: ${c.palette}.` : '',
      c.lighting ? `Lighting: ${c.lighting}.` : '',
      c.cameraLook ? `Composition & Lens: ${c.cameraLook}, clean negative space for mobile captions, framed for ${ratio}.` : `Framed for ${ratio}.`,
      c.negativePrompt ? `Avoid: ${c.negativePrompt}.` : ''
    ].filter(Boolean).join('\n');
  }

  function buildVideoPrompt(project, scene) {
    if (scene.videoPromptOverride && scene.videoPromptOverride.trim()) {
      return scene.videoPromptOverride.trim();
    }
    const c = project.consistency || {};
    const ratio = project.visuals.aspectRatio || (project.format === 'shorts' ? '9:16' : '16:9');
    const styleObj = FS_DATA.VISUAL_STYLES.find((s) => s.id === c.styleId) || FS_DATA.VISUAL_STYLES[0];
    return [
      `Duration: ${scene.duration}s | Aspect Ratio: ${ratio} | Beat: ${(FS_DATA.BEAT_META[scene.beat] || { label: scene.beat }).label}.`,
      `Action: ${scene.visual || 'Subtle living motion matching the narration'}.`,
      `Camera Movement: ${scene.camera || project.visuals.defaultCameraMove || 'Slow push-in'}.`,
      `Look: ${styleObj.label}. ${c.lighting || ''}`.trim(),
      `Consistency: Keep ${c.character || 'subject'} and ${c.location || 'setting'} consistent with previous scene.`,
      `Motion constraint: Smooth realistic motion, no jitter, no morphing text, no sudden jump cuts inside clip.`
    ].join('\n');
  }

  /* ---------- Module 6: Voice Pause Formatter ---------- */
  function formatVoiceText(raw, addPauseCues) {
    const clean = (raw || '').trim();
    if (!addPauseCues) return clean;
    return clean
      .replace(/—/g, ' — [pause 0.3s] ')
      .replace(/([.?!])\s+/g, '$1 [pause 0.4s] ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /* ---------- Module 7: Auto Sound Cue Suggestions ---------- */
  function suggestSceneAudio(scenes) {
    const out = {};
    const map = {
      hook:        { sfxId: 's2', sfxCue: 'Sub hit on opening word', musicAction: 'Brief 0.5s silence, then drop music low', timingNote: '0.0s', volumeDb: '-12 dB' },
      stakes:      { sfxId: 's4', sfxCue: 'Subtle urgency tick or soft whoosh', musicAction: 'Steady bed under voice', timingNote: 'Scene start', volumeDb: '-16 dB' },
      development: { sfxId: 's5', sfxCue: 'Soft click/shutter on visual proof', musicAction: 'Keep clean under narration', timingNote: 'Mid-scene', volumeDb: '-15 dB' },
      rehook:      { sfxId: 's10', sfxCue: 'Quick stop/riser right before twist', musicAction: 'Duck 4 dB then re-enter', timingNote: 'Before twist line', volumeDb: '-13 dB' },
      contrast:    { sfxId: 's7', sfxCue: 'Muted impact thud on contrast', musicAction: 'Add gentle tension', timingNote: 'On key comparison word', volumeDb: '-12 dB' },
      payoff:      { sfxId: 's8', sfxCue: 'Soft warm resolution chime', musicAction: 'Fade out cleanly on final beat', timingNote: 'Last 1.0s', volumeDb: '-14 dB' }
    };
    scenes.forEach((s) => {
      out[s.id] = { ...(map[s.beat] || map.development) };
    });
    return out;
  }

  /* ---------- Module 9: Thumbnail Concepts ---------- */
  function generateThumbnailConcepts(project) {
    const topic = cleanTopic(project.topic || project.title) || 'this subject';
    const isFil = project.language === 'fil';
    return [
      {
        title: 'Single Focal Mystery',
        subject: `Close-up high-contrast object or silhouette representing ${topic}, dark uncluttered background, subtle amber rim light.`,
        overlay: isFil ? 'BAKIT GANITO?' : 'WHY THIS?',
        note: 'Clean left third for 2–3 huge words; subject locked to right third.'
      },
      {
        title: 'Before / After Contrast',
        subject: `Split frame comparing normal vs surprising state of ${topic} using cool slate on left and warm amber on right.`,
        overlay: isFil ? 'ALIN TAMA?' : 'SPOT IT',
        note: 'Let color contrast explain the video before the viewer reads a word.'
      },
      {
        title: 'Human Action Proof',
        subject: `Anonymous hand interacting with ${topic} in mid-action with crisp arrow or subtle highlight circle.`,
        overlay: isFil ? 'WAG GAWIN' : 'CHECK FIRST',
        note: 'Avoid tiny text, avoid cluttered collages, keep high readability on a 6-inch phone.'
      }
    ];
  }

  function buildThumbnailPrompt(project) {
    const th = project.thumbnail || {};
    const c = project.consistency || {};
    const concept = (th.concepts || [])[th.selectedConceptIndex] || null;
    const ratio = th.ratio || (project.format === 'shorts' ? '9:16' : '16:9');
    return [
      `YouTube ${ratio === '9:16' ? 'Shorts cover image' : 'thumbnail background'}, ${ratio} aspect ratio.`,
      concept ? `Subject: ${concept.subject}` : `Subject: Bold high-contrast visual symbol of ${project.topic || project.title}.`,
      `Layout: Leave clean dark negative space on the ${th.layout === 'text-right' ? 'right' : th.layout === 'text-center' ? 'upper-center' : 'left'} side for manual text overlay ("${th.overlayText || 'ADD 2-3 WORDS'}") added later in Canva/Photopea.`,
      `Lighting & Color: ${c.lighting || 'Strong warm-amber vs cool-slate contrast'}, ultra-sharp focal subject, clean background separation.`,
      `IMPORTANT: Do NOT render any text, letters, watermarks, or YouTube logos in the generated image.`
    ].join('\n');
  }

  /* ---------- Module 10: YouTube Publisher SEO ---------- */
  function generatePublisherPack(project) {
    const title = cleanTopic(project.script.selectedTitle || project.title || project.topic) || 'Untitled Video';
    const isShort = project.format === 'shorts';
    const isFil = project.language === 'fil';

    let tCursor = 0;
    const chapters = (project.scenes || []).slice(0, 10).map((s) => {
      const label = (s.onScreenText || FS_DATA.BEAT_META[s.beat]?.label || 'Scene')
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
        .slice(0, 32);
      const line = `${formatTimecode(tCursor)} ${label}`;
      tCursor += Number(s.duration) || 5;
      return line;
    });

    const hookLine = project.script.sections.hook || (project.scenes[0] && project.scenes[0].narration) || title;
    const descLines = [
      hookLine,
      '',
      isFil
        ? `Sa video na ito, tatalakayin natin ang ${project.topic || title} nang mabilis, malinaw, at walang paligoy-ligoy.`
        : `A clear, fast breakdown of ${project.topic || title} — separating the common assumption from what actually matters.`,
      ''
    ];
    if (!isShort && chapters.length >= 3) {
      descLines.push('Chapters:', ...chapters, '');
    } else if (isShort && chapters.length >= 2) {
      descLines.push('Key Beats:', ...chapters, '');
    }
    descLines.push(
      isFil
        ? 'Tip: I-verify lagi ang mga detalye sa sarili mong source bago magdesisyon.'
        : 'Note: Always verify specific numbers or specs against primary sources.',
      '',
      isShort ? '#Shorts #YouTubeShorts #Storytelling' : '#Documentary #Explained #YouTube'
    );

    const kwBase = buildStockKeywords(project, `${title} ${project.niche || ''}`).split(' ').filter(Boolean);
    const hashtags = [
      isShort ? '#Shorts' : '#Explained',
      ...kwBase.slice(0, 3).map((w) => '#' + w.charAt(0).toUpperCase() + w.slice(1)),
      isFil ? '#Tagalog' : '#Storytelling'
    ].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5).join(' ');

    const tagsArr = [
      project.niche,
      project.topic,
      ...kwBase,
      isShort ? 'youtube shorts' : 'video essay',
      isFil ? 'tagalog explainer' : 'faceless youtube'
    ].filter(Boolean).map((x) => x.toLowerCase().trim());
    const tags = [...new Set(tagsArr)].join(', ').slice(0, 480);

    const pinnedComments = isFil
      ? [
        `Anong napansin mo sa ${project.topic || 'topic na ito'}? I-comment ang karanasan mo!`,
        'Gusto mo ba ng Part 2 na mas malalim ang example? Sabihin mo sa baba.',
        'Agree ka ba o may ibang anggulo ka? Usap tayo sa comments.'
      ]
      : [
        `Quick question: what surprised you most about ${project.topic || 'this'}?`,
        'Have you noticed this happen in real life, or is your setup different? Drop your take below.',
        'Want a follow-up breaking down the next detail? Let me know in the comments.'
      ];

    return {
      seoTitles: project.script.titleOptions.length ? [...project.script.titleOptions] : generateTitles(project),
      selectedTitle: title,
      description: descLines.join('\n'),
      hashtags,
      tags,
      pinnedComments
    };
  }

  /* ---------- Compute cumulative timecodes ---------- */
  function getSceneTimeline(scenes) {
    let cursor = 0;
    return (scenes || []).map((scene, index) => {
      const start = cursor;
      const dur = Math.max(1, Number(scene.duration) || 5);
      cursor += dur;
      return { scene, index, start, end: cursor, duration: dur };
    });
  }

  /* ---------- Module 8: CapCut-Ready Editing Guide Text ---------- */
  function buildEditingGuideMarkdown(project) {
    const timeline = getSceneTimeline(project.scenes);
    const totalDur = timeline.length ? timeline[timeline.length - 1].end : 0;
    const mood = FS_DATA.MUSIC_CATALOG.find((m) => m.id === project.sound.selectedMusicMoodId) || FS_DATA.MUSIC_CATALOG[0];
    const capStyle = FS_DATA.CAPTION_STYLES.find((c) => c.id === project.editing.captionStyleId) || FS_DATA.CAPTION_STYLES[0];

    const lines = [
      `# CapCut Editing Guide — ${project.title}`,
      ``,
      `- **Format:** ${project.format === 'shorts' ? 'YouTube Shorts (9:16)' : 'Long-form (16:9)'}`,
      `- **Export Preset:** ${project.editing.capcutPreset}`,
      `- **Planned Duration:** ${formatTimecode(totalDur)} (${totalDur}s) across ${timeline.length} scenes`,
      `- **Caption Style:** ${capStyle.label} — ${capStyle.desc}`,
      `- **Caption Safe Zone:** ${project.editing.captionNotes}`,
      `- **Background Music:** ${project.sound.bgmTrackName || mood.mood} at ${project.sound.musicVolumeDb}`,
      `- **Export Notes:** ${project.editing.exportNotes}`,
      ``,
      `## Step-by-Step CapCut Mobile Build`,
      `1. Open CapCut → **New project** → set aspect ratio to **${project.visuals.aspectRatio || (project.format === 'shorts' ? '9:16' : '16:9')}**.`,
      `2. Import your finished voiceover track first on the main audio track. Trim dead air and long breaths (>0.3s).`,
      `3. Drop in visuals/stock clips scene-by-scene matching the timecodes below.`,
      `4. Add gentle **Keyframes** (scale 100% → 106%) on still images so nothing looks frozen.`,
      `5. Add **Background Music** at **${project.sound.musicVolumeDb}** under voice (use Audio → Volume or keyframes to duck on twists).`,
      `6. Add **Sound Effects** sparingly at the listed timestamps (keep SFX around -10 to -16 dB).`,
      `7. Generate Auto Captions → fix spelling → apply **${capStyle.label}** inside the safe zone.`,
      `8. Review on phone speaker + earphones, then export at **${project.editing.capcutPreset}**.`,
      ``,
      `## Scene-by-Scene Timeline`,
      ``
    ];

    if (!timeline.length) {
      lines.push(`_(No scenes created yet. Add scenes in Storyboard Studio.)_`);
    } else {
      timeline.forEach((item) => {
        const s = item.scene;
        const sa = project.sound.sceneAudio[s.id] || {};
        const sfx = FS_DATA.SFX_CATALOG.find((x) => x.id === sa.sfxId);
        lines.push(`### Scene ${item.index + 1} [${formatTimecode(item.start)} – ${formatTimecode(item.end)}] (${item.duration}s) — ${FS_DATA.BEAT_META[s.beat]?.label || s.beat}`);
        lines.push(`- **Narration:** ${s.narration || '—'}`);
        lines.push(`- **Visual:** ${s.visual || '—'}`);
        lines.push(`- **Camera / Motion:** ${s.camera || '—'}`);
        lines.push(`- **Transition Out:** ${s.transition || 'Hard cut'}`);
        lines.push(`- **On-Screen Text:** ${s.onScreenText || '—'}`);
        lines.push(`- **Music Action:** ${sa.musicAction || 'Steady low bed'}`);
        lines.push(`- **SFX:** ${sfx ? sfx.name : 'None'} ${sa.sfxCue ? `— ${sa.sfxCue}` : ''} ${sa.timingNote ? `(@ ${sa.timingNote})` : ''}`.trim());
        lines.push(``);
      });
    }

    return lines.join('\n');
  }

  return {
    estimateWords,
    estimateSeconds,
    targetWordRange,
    formatTimecode,
    fillTemplate,
    generateIdeas,
    generateTitles,
    generateHooks,
    generateScriptDraft,
    tightenScript,
    divideScriptIntoScenes,
    buildStockKeywords,
    buildImagePrompt,
    buildVideoPrompt,
    formatVoiceText,
    suggestSceneAudio,
    generateThumbnailConcepts,
    buildThumbnailPrompt,
    generatePublisherPack,
    getSceneTimeline,
    buildEditingGuideMarkdown
  };
})();
