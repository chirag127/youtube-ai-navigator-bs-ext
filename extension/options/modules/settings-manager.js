export const SEGMENT_CATEGORIES = [
  { id: 'sponsor', label: 'Sponsor', color: '#00d400' },
  { id: 'selfpromo', label: 'Self Promotion/Unpaid Promotion', color: '#ffff00' },
  { id: 'interaction', label: 'Interaction Reminder', color: '#cc00ff' },
  { id: 'intro', label: 'Intermission/Intro', color: '#00ffff' },
  { id: 'outro', label: 'Endcards/Credits', color: '#0202ed' },
  { id: 'preview', label: 'Preview/Recap', color: '#008fd6' },
  { id: 'hook', label: 'Hook/Greetings', color: '#4169e1' },
  { id: 'music_offtopic', label: 'Off-Topic', color: '#ff9900' },
  { id: 'poi_highlight', label: 'Highlight', color: '#ff1684' },
  { id: 'filler', label: 'Filler/Tangent', color: '#7300ff' },
  { id: 'exclusive_access', label: 'Exclusive Access', color: '#008a5c' },
  { id: 'chapter', label: 'Chapter', color: '#1e90ff' },
  { id: 'content', label: 'Content (Main Video)', color: '#999999' },
];
export const DEFAULT_SEGMENT_CONFIG = { action: 'ignore', speed: 2 };

export class SettingsManager {
  constructor() {
    this.settings = {};
    this.listeners = [];
    this.pendingSave = Promise.resolve();
  }
  async load() {
    try {
      const r = await chrome.storage.sync.get('config');
      if (r.config && Object.keys(r.config).length > 0)
        this.settings = this.mergeWithDefaults(r.config);
      else {
        this.settings = this.getDefaults();
      }
      return this.settings;
    } catch (x) {
      console.error('[SettingsManager] Load error:', x);
      this.settings = this.getDefaults();
      return this.settings;
    }
  }
  async save() {
    const snapshot = structuredClone(this.settings);
    return this.persist(() => snapshot);
  }
  persist(change) {
    const operation = this.pendingSave.then(async () => {
      const next = change();
      next._meta = { ...next._meta, lastUpdated: Date.now() };
      await chrome.storage.sync.set({ config: next });
      this.settings = next;
      this.notify();
      return true;
    });
    this.pendingSave = operation.catch(() => {});
    return operation;
  }
  mergeWithDefaults(loadedSettings) {
    const d = this.getDefaults(),
      m = JSON.parse(JSON.stringify(d));
    const dm = (t, s) => {
      for (const k of Object.keys(s)) {
        if (['__proto__', 'constructor', 'prototype'].includes(k))
          throw new Error('Invalid settings property');
        if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) {
          if (!t[k] || typeof t[k] !== 'object' || Array.isArray(t[k])) t[k] = {};
          dm(t[k], s[k]);
        } else t[k] = s[k];
      }
      return t;
    };
    return dm(m, loadedSettings);
  }
  get(p) {
    if (!p) return this.settings;
    return p.split('.').reduce((o, k) => o?.[k], this.settings);
  }
  set(p, v, target = this.settings) {
    const k = p.split('.');
    if (k.some(key => !key || ['__proto__', 'constructor', 'prototype'].includes(key)))
      throw new Error('Invalid settings path');
    const propKey = k.pop();
    const t = k.reduce((o, key) => {
      if (!o[key] || typeof o[key] !== 'object') o[key] = {};
      return o[key];
    }, target);
    t[propKey] = v;
  }
  async update(p, v) {
    const value = structuredClone(v);
    await this.persist(() => {
      const next = structuredClone(this.settings);
      this.set(p, value, next);
      return next;
    });
  }
  async reset() {
    await this.persist(() => this.getDefaults());
  }
  subscribe(cb) {
    this.listeners.push(cb);
  }
  notify() {
    this.listeners.forEach(cb => cb(this.settings));
  }
  getDefaults() {
    return {
      cache: {
        enabled: true,
        ttl: 86400000,
        transcripts: true,
        comments: true,
        metadata: true,
        segments: true,
        summaries: true,
        maxSize: 50,
      },
      scroll: {
        autoScrollToComments: true,
        scrollBackAfterComments: true,
        showScrollNotification: true,
        smoothScroll: true,
        scrollSpeed: 'medium',
        autoScrollDelay: 500,
      },
      transcript: {
        autoClose: true,
        autoCloseDelay: 1000,
        autoCloseOnCached: false,
        language: 'en',
        method: 'auto',
        includeTimestamps: true,
        autoTranslate: true,
        showOriginal: false,
        highlightKeywords: true,
        autoScroll: true,
      },
      comments: {
        enabled: true,
        limit: 20,
        includeReplies: true,
        sortBy: 'top',
        analyzeSentiment: true,
        filterSpam: true,
        showAuthorBadges: true,
        highlightPinned: true,
      },
      metadata: {
        includeTitle: true,
        includeAuthor: true,
        includeViews: true,
        includeDuration: true,
        includeDescription: true,
        includeTags: true,
        includeUploadDate: true,
        includeCategory: true,
        includeLikes: true,
        includeChapters: true,
      },
      ui: {
        theme: 'dark',
        widgetPosition: 'secondary',
        autoExpand: false,
        showTimestamps: true,
        compactMode: false,
        fontSize: 'medium',
        animationsEnabled: true,
        showTooltips: true,
        iconStyle: 'default',
        fontFamily: 'Inter',
        accentColor: '#3ea6ff',
        borderRadius: 12,
      },
      widget: {
        height: 500,
        minHeight: 200,
        maxHeight: 1200,
        resizable: true,
        tabs: { summary: true, segments: true, chat: true, comments: true },
        opacity: 95,
        hideOnChannels: [],
      },
      ai: {
        apiKey: '',
        model: 'gemini-2.5-flash-lite-preview-09-2025',
        customPrompt: '',
        outputLanguage: 'en',
        temperature: 0.7,
        maxTokens: 8192,
        streamResponse: true,
        contextWindow: 'auto',
        safetySettings: 'default',
        summaryLength: 'medium',
        maxInsights: 8,
        maxFAQ: 5,
        includeTimestamps: true,
        baseUrl: '',
        topP: 0.95,
        topK: 40,
      },
      prompts: {
        segments: {
          roleDescription:
            'Elite Video Segmentation Specialist with 15+ years analyzing YouTube content structure and SponsorBlock taxonomy',
          timingAccuracyTarget: 2,
          enablePatternHints: true,
          sponsorDurationRange: [30, 90],
          introDurationRange: [5, 15],
          outroDurationRange: [10, 30],
          minSegmentsShort: 3,
          minSegmentsLong: 8,
          videoLengthThreshold: 600,
        },
        comprehensive: {
          roleDescription:
            'Elite AI Video Analyst - Senior Content Strategist with 20+ years analyzing educational, entertainment, and technical content',
          keywordBoldingEnabled: true,
          includeResourcesSection: true,
          includeActionableTakeaways: true,
          maxResourcesMentioned: 10,
          maxTakeaways: 5,
        },
        comments: {
          roleDescription:
            'Elite Community Sentiment Analyst with expertise in YouTube audience psychology and engagement patterns',
          enableSpamFiltering: true,
          enableSentimentLabeling: true,
          minLikesForHighEngagement: 10,
          maxThemes: 7,
          maxQuestions: 5,
          includeCreatorOpportunities: true,
        },
        chat: {
          enablePatternHints: true,
        },
      },
      automation: {
        autoAnalyze: true,
        autoSummarize: true,
        autoExtractKeyPoints: true,
        autoDetectLanguage: true,
        autoLoadTranscript: true,
      },
      segments: {
        enabled: false,
        categories: {
          sponsor: { action: 'skip', speed: 2 },
          selfpromo: { action: 'skip', speed: 2 },
          interaction: { action: 'ignore', speed: 2 },
          intro: { action: 'ignore', speed: 2 },
          outro: { action: 'ignore', speed: 2 },
          preview: { action: 'ignore', speed: 2 },
          hook: { action: 'ignore', speed: 2 },
          music_offtopic: { action: 'ignore', speed: 2 },
          poi_highlight: { action: 'ignore', speed: 2 },
          filler: { action: 'ignore', speed: 2 },
          exclusive_access: { action: 'ignore', speed: 2 },
          chapter: { action: 'ignore', speed: 1 },
          content: { action: 'ignore', speed: 1 },
        },
        autoSkip: false,
        showNotifications: true,
        skipTolerance: 0.5,
        minSegmentDuration: 1,
        showMarkers: true,
        colorCodeMarkers: true,
        userOverrides: {},
      },
      externalApis: {
        enabled: true,
        tmdb: { key: '', enabled: true },
        newsData: { key: '', enabled: true },
        googleFactCheck: { key: '', enabled: true },
        igdb: { clientId: '', accessToken: '', enabled: true },
        musicBrainz: { enabled: true },
        openLibrary: { enabled: true },
        semanticScholar: { enabled: true },
        wikidata: { enabled: true },
        datamuse: { enabled: true },
        openMeteo: { enabled: true },
        geniusLyrics: { enabled: true },
        deArrow: { enabled: true, usePrivateAPI: true, timeout: 5000 },
        sponsorBlock: { enabled: true, timeout: 5000 },
      },
      advanced: {
        debugMode: false,
        saveHistory: true,
        maxHistoryItems: 100,
        enableTelemetry: false,
        experimentalFeatures: false,
        verboseLogging: false,
        exportFormat: 'json',
        logging: {
          apiErrors: true,
          metadataErrors: true,
          contextErrors: true,
          verbose: false,
        },
      },
      performance: {
        maxConcurrentRequests: 3,
        rateLimitDelay: 1000,
        retryAttempts: 3,
        retryDelay: 2000,
        enableCompression: true,
        lazyLoad: true,
        prefetchData: true,
      },
      notifications: {
        enabled: true,
        position: 'top-right',
        duration: 3000,
        sound: false,
        showOnSave: true,
        showOnError: true,
        showProgress: true,
      },
      _meta: { version: '1.0.0', lastUpdated: Date.now(), onboardingCompleted: false },
    };
  }
  export() {
    const excluded = new Set([
      'apiKey', 'GAK', 'key', 'accessToken', 'clientId', 'customPrompt', 'baseUrl',
      'prompts', 'hideOnChannels', 'userOverrides', '_meta',
    ]);
    const portable = (value, template) => {
      const result = {};
      for (const key of Object.keys(template)) {
        if (excluded.has(key) || value?.[key] === undefined) continue;
        const item = value[key];
        if (Array.isArray(template[key])) {
          if (Array.isArray(item) && item.every(entry => typeof entry === 'number'))
            result[key] = item;
        } else if (template[key] && typeof template[key] === 'object') {
          if (item && typeof item === 'object' && !Array.isArray(item))
            result[key] = portable(item, template[key]);
        } else if (typeof item === typeof template[key]) result[key] = item;
      }
      return result;
    };
    return JSON.stringify(portable(this.settings, this.getDefaults()), null, 2);
  }
  async import(j) {
    try {
      const i = JSON.parse(j);
      if (!i || typeof i !== 'object' || Array.isArray(i))
        throw new Error('Settings must be an object');
      const validate = value => {
        if (!value || typeof value !== 'object') return;
        for (const key of Object.keys(value)) {
          if (['__proto__', 'constructor', 'prototype'].includes(key))
            throw new Error('Invalid settings property');
          validate(value[key]);
        }
      };
      validate(i);
      await this.persist(() => {
        const merge = (target, source) => {
          for (const [key, value] of Object.entries(source)) {
            if (value && typeof value === 'object' && !Array.isArray(value)) {
              if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key]))
                target[key] = {};
              merge(target[key], value);
            } else target[key] = value;
          }
          return target;
        };
        return this.mergeWithDefaults(merge(structuredClone(this.settings), i));
      });
      return true;
    } catch (x) {
      console.error('[Settings] Import failed:', x);
      return false;
    }
  }
}
