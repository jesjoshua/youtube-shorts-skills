/* =========================================================
   FACELESS STUDIO AI — Data Model, Catalogs & Templates
   ========================================================= */
window.FS_DATA = (() => {
  'use strict';

  const SCHEMA_VERSION = 1;

  const MODULES = [
    { id: 'dashboard',  num: 1,  short: 'Home',      name: 'Dashboard',          desc: 'Overview & progress',       group: 'Studio',     icon: 'home' },
    { id: 'ideas',      num: 2,  short: 'Ideas',     name: 'Idea Lab',           desc: 'Topics & viral angles',     group: 'Create',     icon: 'lightbulb' },
    { id: 'script',     num: 3,  short: 'Script',    name: 'Script Studio',      desc: 'Hooks, story & payoff',     group: 'Create',     icon: 'fileText' },
    { id: 'storyboard', num: 4,  short: 'Board',     name: 'Storyboard Studio',  desc: 'Scenes & camera plan',      group: 'Create',     icon: 'layout' },
    { id: 'visuals',    num: 5,  short: 'Visuals',   name: 'Visual Studio',      desc: 'Prompts & references',      group: 'Produce',    icon: 'image' },
    { id: 'voice',      num: 6,  short: 'Voice',     name: 'Voice Studio',       desc: 'Narration & audio clips',   group: 'Produce',    icon: 'mic' },
    { id: 'sound',      num: 7,  short: 'Sound',     name: 'Sound Studio',       desc: 'Music & SFX timeline',      group: 'Produce',    icon: 'music' },
    { id: 'editing',    num: 8,  short: 'Edit',      name: 'Editing Planner',    desc: 'Timeline & CapCut guide',   group: 'Finish',     icon: 'scissors' },
    { id: 'thumbnail',  num: 9,  short: 'Thumb',     name: 'Thumbnail Studio',   desc: 'Concepts & composition',    group: 'Finish',     icon: 'frame' },
    { id: 'publisher',  num: 10, short: 'Publish',   name: 'YouTube Publisher',  desc: 'SEO, tags & checklist',     group: 'Finish',     icon: 'upload' },
    { id: 'library',    num: 11, short: 'Library',   name: 'Project Library',    desc: 'Save, import & export',     group: 'Manage',     icon: 'folder' }
  ];

  const BEAT_META = {
    hook:        { label: 'Hook',        color: 'var(--beat-hook)',     hex: '#fb7185' },
    stakes:      { label: 'Stakes',      color: 'var(--beat-stakes)',   hex: '#f59e0b' },
    development: { label: 'Development', color: 'var(--beat-dev)',      hex: '#38bdf8' },
    rehook:      { label: 'Re-hook',     color: 'var(--beat-rehook)',   hex: '#e879f9' },
    contrast:    { label: 'Contrast',    color: 'var(--beat-contrast)', hex: '#2dd4bf' },
    payoff:      { label: 'Payoff',      color: 'var(--beat-payoff)',   hex: '#34d399' }
  };

  const VISUAL_STYLES = [
    { id: 'cinematic',   label: 'Cinematic Realistic',    prompt: 'cinematic photorealistic film still, 35mm lens, shallow depth of field, subtle film grain, rich shadow detail, moody color grade' },
    { id: 'documentary', label: 'Dark Documentary',       prompt: 'dark investigative documentary photography, natural gritty lighting, editorial realism, muted desaturated palette with warm tungsten highlights' },
    { id: 'illustration',label: '2D Editorial Illustration', prompt: 'clean modern 2D editorial vector illustration, bold silhouettes, dramatic rim light, limited cohesive palette, crisp storytelling composition' },
    { id: 'minimal3d',   label: 'Minimalist 3D Render',   prompt: 'minimalist stylized 3D diorama render, soft studio global illumination, matte clay and brushed metal textures, clean depth' },
    { id: 'archival',    label: 'Vintage Archival',       prompt: 'authentic vintage archival photograph look, soft sepia-neutral tone, analog grain, subtle vignette, historical documentary framing' },
    { id: 'anime',       label: 'Moody Anime / Comic',    prompt: 'high-contrast anime cinema keyframe, dramatic speed lighting, expressive framing, clean linework, atmospheric fog' },
    { id: 'stock',       label: 'Free Stock B-Roll Plan', prompt: 'realistic stock video frame suitable for Pexels/Pixabay search, clean subject separation, natural lighting' }
  ];

  const LIGHTING_PRESETS = [
    'Moody chiaroscuro with warm amber key light and cool slate rim light',
    'Overcast diffused daylight, natural realistic contrast',
    'Golden hour backlight with atmospheric haze',
    'Late-night neon and streetlight reflections on wet surfaces',
    'Low-key spotlight against deep dark studio background',
    'Crisp neutral studio lighting, high readability'
  ];

  const CAMERA_MOVES = [
    'Slow push-in (dolly forward)',
    'Subtle pull-out reveal',
    'Handheld slight drift for realism',
    'Smooth horizontal pan left-to-right',
    'Low-angle tilt up for authority',
    'Static locked-off tension frame',
    'Top-down overhead shot',
    'Quick whip-zoom punch on keyword'
  ];

  const TRANSITIONS = [
    'Hard cut (clean)',
    'J-cut (audio leads picture)',
    'Match cut on shape/motion',
    'Zoom punch / Whip transition',
    'Quick flash fade (2–4 frames)',
    'Cross-dissolve (0.3s)',
    'Dip to black (dramatic pause)',
    'Slide / wipe directional'
  ];

  const MUSIC_CATALOG = [
    { id: 'm1', mood: 'Mystery & Suspense', bpm: '72–90 BPM', energy: 'Low → Building', db: '-20 dB under voice', source: 'YouTube Audio Library / Pixabay Music', keywords: 'dark ambient pulse documentary suspense minimal' },
    { id: 'm2', mood: 'Cinematic Storytelling', bpm: '85–105 BPM', energy: 'Medium', db: '-18 dB under voice', source: 'YouTube Audio Library / Incompetech', keywords: 'emotional cinematic piano strings subtle build' },
    { id: 'm3', mood: 'Fast Educational / Tech', bpm: '110–125 BPM', energy: 'Upbeat Crisp', db: '-21 dB under voice', source: 'YouTube Audio Library / Pixabay Music', keywords: 'modern lo-fi beat clean electronic corporate minimal' },
    { id: 'm4', mood: 'History & Tragedy', bpm: '60–78 BPM', energy: 'Solemn', db: '-20 dB under voice', source: 'YouTube Audio Library', keywords: 'somber cello drone historical documentary slow' },
    { id: 'm5', mood: 'High-Stakes Action / Money', bpm: '100–120 BPM', energy: 'Driving', db: '-19 dB under voice', source: 'Pixabay Music / YouTube Audio Library', keywords: 'tension percussion tick synth bass dramatic' },
    { id: 'm6', mood: 'Calm Reflection / Advice', bpm: '75–92 BPM', energy: 'Calm', db: '-22 dB under voice', source: 'YouTube Audio Library', keywords: 'warm acoustic ambient soft lo-fi chill' }
  ];

  const SFX_CATALOG = [
    { id: 's1', name: 'Soft Whoosh', use: 'Scene changes & text pops', beat: 'transition', db: '-12 dB', keywords: 'clean airy whoosh transition' },
    { id: 's2', name: 'Deep Sub Boom', use: 'Hook hit, big reveal, twist', beat: 'hook', db: '-10 dB', keywords: 'cinematic sub bass drop hit' },
    { id: 's3', name: 'Short Riser', use: '1.5s before re-hook or payoff', beat: 'rehook', db: '-14 dB', keywords: 'tension riser swell short' },
    { id: 's4', name: 'Clock Tick', use: 'Urgency, countdown, stakes', beat: 'stakes', db: '-16 dB', keywords: 'steady clock ticking dry' },
    { id: 's5', name: 'Camera Shutter / Click', use: 'Evidence photo or stat reveal', beat: 'development', db: '-13 dB', keywords: 'analog camera shutter click' },
    { id: 's6', name: 'Paper / Page Turn', use: 'Archival notes, records, history', beat: 'development', db: '-15 dB', keywords: 'crisp paper rustle turn' },
    { id: 's7', name: 'Subtle Impact Thud', use: 'Key word emphasis / contrast', beat: 'contrast', db: '-11 dB', keywords: 'muted cinematic thud hit' },
    { id: 's8', name: 'Soft Chime / Resolution', use: 'Final payoff or takeaway', beat: 'payoff', db: '-14 dB', keywords: 'warm soft bell chord resolution' },
    { id: 's9', name: 'Notification / Ping', use: 'Modern phone/app/stat cue', beat: 'development', db: '-14 dB', keywords: 'minimal ui pop ping' },
    { id: 's10', name: 'Tape Stop / Silence Drop', use: 'Head-fake twist moment', beat: 'rehook', db: '-12 dB', keywords: 'record stop vinyl cut' }
  ];

  const CAPTION_STYLES = [
    { id: 'wordpop',  label: 'Bold Word-Pop (Shorts)',  desc: '2–4 words per frame, bold sans-serif, yellow/amber highlight on keyword, dark stroke.' },
    { id: 'clean',    label: 'Clean Subtitle',          desc: '1–2 short lines, crisp white text with subtle dark pill box behind it.' },
    { id: 'doc',      label: 'Documentary Highlight',   desc: 'Lower-middle sentence phrases, amber highlight only on numbers, dates, and twists.' },
    { id: 'minimal',  label: 'Minimal Key Terms Only',  desc: 'Only put stats, names, and big claims on screen so visuals breathe.' }
  ];

  const VOICE_STYLES = [
    'Calm & Gripping Narrator',
    'Serious Documentary Host',
    'Conversational Friend',
    'Energetic Storyteller',
    'Quiet Suspense / Mystery',
    'Clear Educational Guide'
  ];

  const TONES = [
    'Suspenseful Documentary',
    'Conversational Storytelling',
    'Sharp Educational',
    'Mystery & Twist',
    'Direct Practical Guide',
    'Reflective / Human Interest'
  ];

  const FREE_PROMPT_TEMPLATES = [
    {
      id: 'idea-dopamine',
      category: 'Idea Lab',
      title: 'High-Retention Idea Generator (Dopamine Loop)',
      body: `You are a YouTube storytelling strategist. Generate 8 faceless video ideas for:
- Niche / Topic: {{topic}}
- Audience: {{audience}}
- Format: {{format}} ({{duration}}s)
- Language: {{language}}

For each idea give:
1. Working Title (curiosity gap, zero clickbait lies)
2. Stakes (why the viewer should care right now)
3. Big Question (one clear unanswered question)
4. Plausible Twist / Head Fake (truthful complication)
5. Visual Proof (what to show on screen with free stock/AI images)

Avoid generic listicles and vague claims. Do not invent statistics.`
    },
    {
      id: 'script-writer',
      category: 'Script Studio',
      title: 'Natural Spoken Script Writer (EN / Taglish)',
      body: `Write a faceless YouTube {{format}} narration script strictly based on verified facts/ideas below.
- Topic: {{topic}}
- Target Duration: {{duration}} seconds (~{{targetWords}} spoken words)
- Language: {{language}} (natural spoken tone, no robotic phrasing)
- Tone: {{tone}}

Rules:
- Open immediately with the strongest relevant moment (NO "Hey guys", NO "Welcome back").
- Structure: Hook -> Context & Stakes -> Main Development -> Re-hook/Twist -> Contrast -> Payoff.
- Keep sentences short and punchy for phone viewers.
- End crisply right after the payoff (NO "Thanks for watching" outro).
- Give 3 truthful hook options first, then the full script.
- Flag any claim that needs fact-checking with [VERIFY].`
    },
    {
      id: 'script-tighten',
      category: 'Script Studio',
      title: 'Retention Audit & Tighten Draft',
      body: `Audit this YouTube {{format}} script for viewer retention and pacing.
Target length: {{duration}} seconds. Language: {{language}}.

Script:
{{script}}

Return:
1. Weakest 2 lines that could make viewers swipe away.
2. Filler words or repeated ideas to cut.
3. A sharper 1–2 sentence opening hook (faithful to the script).
4. A mid-video re-hook placed before attention dips.
5. Tightened final script ready to record.`
    },
    {
      id: 'storyboard-split',
      category: 'Storyboard',
      title: 'Scene-by-Scene Visual Storyboard',
      body: `Convert this script into a scene-by-scene storyboard for a {{aspectRatio}} faceless video.
Visual style: {{visualStyle}}.
Recurring character/world: {{character}}.

Script:
{{script}}

For each scene provide:
- Scene # and duration in seconds (total ~{{duration}}s)
- Story beat (Hook / Stakes / Development / Re-hook / Contrast / Payoff)
- Exact narration line
- Visual description (concrete, showable on screen)
- Camera direction & transition
- Short on-screen text (2–5 words max)`
    },
    {
      id: 'fact-check',
      category: 'Quality Check',
      title: 'Truth & Copyright Safety Check',
      body: `Review my video script below before I publish it on YouTube:
{{script}}

List:
1. Every factual claim, date, number, or quote I MUST verify from a primary source.
2. Any phrasing that sounds exaggerated, misleading, or clickbait.
3. Potential YouTube policy / advertiser-friendly concerns.
4. Safer, still-engaging rewrites for flagged lines.`
    }
  ];

  const DEFAULT_PUBLISH_CHECKLIST = [
    { id: 'c1', title: 'Fact-check all claims & numbers', desc: 'Verify dates, quotes, statistics, and names from reliable sources.', done: false },
    { id: 'c2', title: 'Confirm free-to-use audio & visuals', desc: 'Only use YouTube Audio Library, Pixabay, Pexels, or assets you own/generated.', done: false },
    { id: 'c3', title: 'Check mobile captions & safe zones', desc: 'Keep text away from Shorts bottom description, top bar, and right-side icons.', done: false },
    { id: 'c4', title: 'Strong first frame (0.0s–1.5s)', desc: 'No black fade-in, no logo intro, immediate visual proof.', done: false },
    { id: 'c5', title: 'YouTube altered/synthetic content disclosure', desc: 'Check Studio disclosure if realistic AI media depicts real people/events.', done: false },
    { id: 'c6', title: 'Title, description & cover frame set', desc: 'Pick the clearest frame (Shorts) or upload 16:9 thumbnail (Long-form).', done: false },
    { id: 'c7', title: 'Pinned comment ready', desc: 'Draft a genuine question or follow-up teaser to spark discussion.', done: false },
    { id: 'c8', title: 'Watch full export with sound on phone', desc: 'Check voice clarity vs background music before switching from Unlisted to Public.', done: false }
  ];

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createEmptyProject(overrides = {}) {
    const now = new Date().toISOString();
    const format = overrides.format || 'shorts';
    const duration = overrides.duration || (format === 'shorts' ? 45 : 300);
    const language = overrides.language || 'en';
    const aspectRatio = format === 'shorts' ? '9:16' : '16:9';

    return {
      id: uid('proj'),
      schemaVersion: SCHEMA_VERSION,
      createdAt: now,
      updatedAt: now,
      title: overrides.title || 'Untitled Faceless Video',
      niche: overrides.niche || '',
      topic: overrides.topic || '',
      audience: overrides.audience || 'Curious mobile viewers aged 18–34',
      format,
      duration,
      language,
      tone: overrides.tone || 'Suspenseful Documentary',
      ideas: {
        saved: [],
        generated: [],
        selectedIdeaId: null
      },
      script: {
        titleOptions: [],
        selectedTitle: overrides.title || '',
        hooks: [],
        selectedHookIndex: 0,
        sections: {
          hook: '',
          stakes: '',
          development: '',
          rehook: '',
          contrast: '',
          payoff: ''
        },
        fullText: '',
        notes: ''
      },
      consistency: {
        styleId: 'cinematic',
        palette: 'Deep obsidian, slate blue shadows, warm tungsten amber accents',
        character: 'Faceless silhouette / hands-only narrator perspective where needed; no inconsistent close-up faces',
        location: 'Consistent real-world moody environment matching the topic',
        lighting: LIGHTING_PRESETS[0],
        cameraLook: '35mm cinema lens, subtle film grain, shallow depth of field',
        negativePrompt: 'text artifacts, watermark, blurry face, distorted hands, oversaturated neon clutter, stock logo'
      },
      scenes: [],
      visuals: {
        aspectRatio,
        defaultCameraMove: CAMERA_MOVES[0],
        referenceAssets: [] // metadata mirrored from IndexedDB
      },
      voice: {
        style: VOICE_STYLES[0],
        emotion: 'Measured, curious, slightly urgent',
        pace: 'natural',
        targetWpm: language === 'fil' ? 135 : 150,
        addPauseCues: true,
        directionNotes: 'Record in a quiet room, phone mic ~15cm away at a slight angle. Emphasize numbers and contrast words.',
        chunkStatus: {},
        audioAssets: [] // metadata mirrored from IndexedDB
      },
      sound: {
        selectedMusicMoodId: 'm1',
        musicSearchNotes: '',
        musicVolumeDb: '-20 dB',
        bgmTrackName: '',
        assets: [], // metadata mirrored from IndexedDB + external bookmarks
        sceneAudio: {} // { sceneId: { sfxId, sfxCue, musicAction, timingNote, volumeDb } }
      },
      editing: {
        captionStyleId: format === 'shorts' ? 'wordpop' : 'doc',
        captionNotes: format === 'shorts'
          ? 'Place captions centered around lower-middle (60–72% height) so YouTube Shorts UI never covers text.'
          : 'Clean lower-third subtitles with subtle dark box; keep faces/subjects unobstructed.',
        capcutPreset: format === 'shorts' ? '1080×1920 • 30fps • 9:16' : '1920×1080 • 30fps • 16:9',
        exportNotes: 'Recommended bitrate: Higher (10–15 Mbps) for sharp dark gradients.',
        manualChecklistDone: {}
      },
      thumbnail: {
        concepts: [],
        selectedConceptIndex: 0,
        overlayText: '',
        accentColor: '#f59e0b',
        bgStyle: 'dark-contrast',
        layout: 'text-left',
        ratio: aspectRatio,
        customPrompt: '',
        notes: ''
      },
      publisher: {
        seoTitles: [],
        selectedTitle: '',
        description: '',
        hashtags: format === 'shorts' ? '#Shorts #Storytelling #Facts' : '#Documentary #Explained #YouTube',
        tags: '',
        pinnedComments: [],
        selectedCommentIndex: 0,
        checklist: DEFAULT_PUBLISH_CHECKLIST.map((item) => ({ ...item }))
      }
    };
  }

  function createDemoProject() {
    const p = createEmptyProject({
      title: 'Why 70% of Old Phone Chargers Stay Warm (Even Idle)',
      niche: 'Everyday Tech & Hidden Science',
      topic: 'Vampire power and cheap phone chargers staying warm when nothing is plugged in',
      audience: 'Android users & budget-conscious viewers in the Philippines and worldwide',
      format: 'shorts',
      duration: 45,
      language: 'en',
      tone: 'Sharp Educational'
    });

    p.ideas.saved = [
      {
        id: uid('idea'),
        title: 'Why Your Empty Phone Charger Still Feels Warm',
        angle: 'Everyday Mystery → Practical Proof',
        stakes: 'Most people leave chargers plugged in overnight thinking zero charging means zero energy or wear.',
        bigQuestion: 'What is a charger actually doing inside when your phone is disconnected?',
        twist: 'Modern quality chargers draw very little standby power — the real difference is cheap unregulated bricks vs certified ones.',
        payoff: 'A simple 3-second touch check helps you spot which chargers waste heat and wear out faster.',
        createdAt: new Date().toISOString()
      }
    ];
    p.ideas.selectedIdeaId = p.ideas.saved[0].id;

    p.script.titleOptions = [
      'Why Empty Phone Chargers Still Feel Warm',
      'What Happens Inside a Plugged-In Charger With No Phone',
      'Is Leaving Your Charger Plugged In Actually Bad?',
      'The Hidden Reason Cheap Chargers Run Hot',
      'Wait—Your Charger Doesn’t Stop When You Unplug'
    ];
    p.script.selectedTitle = p.script.titleOptions[0];

    p.script.hooks = [
      { label: 'Curiosity Gap', text: 'Your phone isn’t even connected — so why is your charger still slightly warm?' },
      { label: 'Bold Contrast', text: 'Unplugging your phone stops charging. It doesn’t always stop the charger from working.' },
      { label: 'Practical Stakes', text: 'Before you leave another charger plugged in tonight, touch the brick for two seconds.' }
    ];
    p.script.selectedHookIndex = 0;

    p.script.sections = {
      hook: 'Your phone isn’t even connected — so why is your charger still slightly warm?',
      stakes: 'Most of us leave bricks plugged into the wall all day, assuming an empty cable means zero activity inside.',
      development: 'Inside every USB charger is a tiny power converter constantly turning high-voltage wall current into safe low-voltage power. Even without a phone, its standby circuit stays awake listening for a device.',
      rehook: 'Wait — does that mean it’s skyrocketing your electric bill? Usually no. Certified modern chargers sip only a tiny fraction of a watt in standby.',
      contrast: 'The real warning sign is noticeable heat or buzzing. That often points to older transformers or low-quality uncertified bricks wasting energy as constant heat.',
      payoff: 'So do a quick two-second check tonight: slightly cool is normal standby. Consistently warm when idle? Unplug it — and consider replacing it.'
    };
    p.script.fullText = Object.values(p.script.sections).join('\n\n');

    p.consistency = {
      styleId: 'cinematic',
      palette: 'Dark matte desk charcoal, soft cool rim light, warm amber glow for heat cues',
      character: 'Close-up anonymous hand only (no face shown), consistent dark charcoal wall background',
      location: 'Minimalist bedroom nightstand with wall outlet and matte desk surface',
      lighting: LIGHTING_PRESETS[0],
      cameraLook: 'Macro & 35mm cinema lens, subtle grain, crisp focus on objects',
      negativePrompt: 'text, watermark, distorted fingers, messy cables, cartoon logos, blurry focus'
    };

    const rawScenes = [
      {
        beat: 'hook', dur: 5,
        narration: p.script.sections.hook,
        visual: 'Extreme close-up of a matte white phone charger plugged into a dark wall outlet, empty cable dangling, subtle warm amber glow fading around the adapter body.',
        camera: 'Slow push-in (dolly forward)',
        transition: 'Hard cut (clean)',
        onScreenText: 'NO PHONE. STILL WARM?'
      },
      {
        beat: 'stakes', dur: 7,
        narration: p.script.sections.stakes,
        visual: 'Over-the-shoulder shot of a hand unplugging a smartphone from a bedside charger and walking away, leaving the brick still stuck in the outlet.',
        camera: 'Handheld slight drift for realism',
        transition: 'J-cut (audio leads picture)',
        onScreenText: 'LEFT IN THE WALL'
      },
      {
        beat: 'development', dur: 10,
        narration: p.script.sections.development,
        visual: 'Clean cutaway visual of a minimalist charger cross-section silhouette showing tiny copper coil and glowing standby circuit icon turning AC lines into calm USB output.',
        camera: 'Smooth horizontal pan left-to-right',
        transition: 'Match cut on shape/motion',
        onScreenText: 'STANDBY CIRCUIT ON'
      },
      {
        beat: 'rehook', dur: 8,
        narration: p.script.sections.rehook,
        visual: 'Split visual contrast: an old bulky warm-toned adapter vs a modern compact certified charger sitting cool beside a simple minimal electricity meter graphic.',
        camera: 'Quick whip-zoom punch on keyword',
        transition: 'Zoom punch / Whip transition',
        onScreenText: 'TINY BILL? USUALLY YES'
      },
      {
        beat: 'contrast', dur: 8,
        narration: p.script.sections.contrast,
        visual: 'Moody low-key shot of an unbranded generic charger brick under subtle amber thermal-style tint highlighting wasted heat rising.',
        camera: 'Static locked-off tension frame',
        transition: 'Quick flash fade (2–4 frames)',
        onScreenText: 'REAL SIGN: HEAT'
      },
      {
        beat: 'payoff', dur: 7,
        narration: p.script.sections.payoff,
        visual: 'Anonymous hand gently tests the brick surface, then firmly pulls the warm plug from the wall outlet; soft calm slate lighting returns.',
        camera: 'Subtle pull-out reveal',
        transition: 'Dip to black (dramatic pause)',
        onScreenText: 'COOL = OK • WARM = UNPLUG'
      }
    ];

    p.scenes = rawScenes.map((s) => ({
      id: uid('scn'),
      beat: s.beat,
      duration: s.dur,
      narration: s.narration,
      visual: s.visual,
      camera: s.camera,
      transition: s.transition,
      onScreenText: s.onScreenText,
      imagePromptOverride: '',
      videoPromptOverride: '',
      stockKeywords: ''
    }));

    p.sound.selectedMusicMoodId = 'm3';
    p.sound.musicVolumeDb = '-21 dB';
    p.sound.sceneAudio = {
      [p.scenes[0].id]: { sfxId: 's2', sfxCue: 'Subtle sub hit on "still warm"', musicAction: 'Hold silent for 0.8s, fade in beat', timingNote: '0.0s', volumeDb: '-12 dB' },
      [p.scenes[1].id]: { sfxId: 's1', sfxCue: 'Soft unplug click / whoosh', musicAction: 'Keep steady low pulse', timingNote: 'Start of scene', volumeDb: '-15 dB' },
      [p.scenes[2].id]: { sfxId: 's5', sfxCue: 'Subtle electric hum / click', musicAction: 'Steady under narration', timingNote: 'On "converter"', volumeDb: '-16 dB' },
      [p.scenes[3].id]: { sfxId: 's10', sfxCue: 'Short pause drop before "Wait"', musicAction: 'Duck 4 dB then return', timingNote: 'Mid-scene', volumeDb: '-13 dB' },
      [p.scenes[4].id]: { sfxId: 's7', sfxCue: 'Low muted thud on "heat"', musicAction: 'Add subtle tension', timingNote: 'On "warning sign"', volumeDb: '-12 dB' },
      [p.scenes[5].id]: { sfxId: 's8', sfxCue: 'Soft resolution chime / clean click', musicAction: 'Cut music cleanly at end', timingNote: 'Last 1s', volumeDb: '-14 dB' }
    };

    p.thumbnail.concepts = [
      {
        title: 'Thermal Glow Mystery',
        subject: 'Phone charger plugged into dark wall with dangling empty cable & subtle amber heat glow',
        overlay: 'STILL ON?',
        note: 'Clean empty space on the left for bold white/amber text.'
      },
      {
        title: 'Cool vs Warm Split',
        subject: 'Two charger bricks side by side: cool slate blue vs subtle warm orange',
        overlay: 'CHECK YOURS',
        note: 'Instant visual contrast understood in 0.5 seconds on mobile.'
      },
      {
        title: 'Hand Touch Test',
        subject: 'Anonymous hand reaching to touch plugged-in wall adapter',
        overlay: 'UNPLUG THIS',
        note: 'Action cue creates strong curiosity.'
      }
    ];
    p.thumbnail.overlayText = 'STILL ON?';
    p.thumbnail.layout = p.format === 'shorts' ? 'text-center' : 'text-left';

    p.publisher.seoTitles = [...p.script.titleOptions];
    p.publisher.selectedTitle = p.script.titleOptions[0];
    p.publisher.description = [
      'Your phone isn’t even connected — so why is your charger still slightly warm?',
      'Here is what happens inside a standby USB adapter, when a little warmth is normal, and when it is smarter to unplug.',
      '',
      'Chapters:',
      '00:00 Why it stays warm',
      '00:12 Standby circuits explained',
      '00:22 Bill myth vs real warning sign',
      '00:38 Quick 2-second check',
      '',
      'Verify specs on your own charger label (look for safety certifications).',
      '#Shorts #TechTips #EverydayScience'
    ].join('\n');
    p.publisher.tags = 'phone charger warm, vampire power, charger plugged in, tech tips, everyday science, android tips, electrical safety, faceless youtube shorts';
    p.publisher.pinnedComments = [
      'Quick test: check the charger nearest you right now — cool, slightly warm, or hot? (Comment the brand/type too if you want.)',
      'Do you unplug your charger every time or leave it in the wall? Curious how everyone does it.',
      'Want part 2 on whether overnight charging actually hurts modern phone batteries?'
    ];

    return p;
  }

  return {
    SCHEMA_VERSION,
    MODULES,
    BEAT_META,
    VISUAL_STYLES,
    LIGHTING_PRESETS,
    CAMERA_MOVES,
    TRANSITIONS,
    MUSIC_CATALOG,
    SFX_CATALOG,
    CAPTION_STYLES,
    VOICE_STYLES,
    TONES,
    FREE_PROMPT_TEMPLATES,
    DEFAULT_PUBLISH_CHECKLIST,
    uid,
    createEmptyProject,
    createDemoProject
  };
})();
