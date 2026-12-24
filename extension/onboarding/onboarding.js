class OnboardingFlow {
  constructor() {
    this.currentStep = 0;
    this.totalSteps = 4;
    this.settings = {};
    this.pendingSave = Promise.resolve();
    this.init();
  }
  async init() {
    await this.loadSettings();
    this.setupEventListeners();
    this.updateUI();
  }
  async loadSettings() {
    try {
      const r = await chrome.storage.sync.get('config');
      this.settings = r.config || this.getDefaults();
    } catch (err) {
      console.error('Err:LoadSettings', err);
      this.settings = this.getDefaults();
    }
  }
  async saveSettings(p, v) {
    const operation = this.pendingSave.then(async () => {
      const next = structuredClone(this.settings);
      const k = p.split('.'),
        last = k.pop(),
        t = k.reduce((o, key) => {
          o[key] = o[key] || {};
          return o[key];
        }, next);
      t[last] = v;
      await chrome.storage.sync.set({ config: next });
      this.settings = next;
    });
    this.pendingSave = operation.catch(() => {});
    try {
      await operation;
      document.getElementById('onboardingStatus').textContent = '';
      return true;
    } catch (err) {
      console.error('Err:SaveSettings', err);
      document.getElementById('onboardingStatus').textContent =
        'Settings were not saved. Please try again.';
      return false;
    }
  }
  getDefaults() {
    const defaults = {
      ai: { GAK: '', model: 'gemini-2.5-flash-lite-preview-09-2025', outputLanguage: 'en' },
      automation: { autoAnalyze: true },
      segments: { enabled: true },
      _meta: { onboardingCompleted: false, version: '1.0.0', lastUpdated: Date.now() },
    };
    return defaults;
  }
  setupEventListeners() {
    document.getElementById('nextBtn')?.addEventListener('click', () => this.nextStep());
    document.getElementById('backBtn')?.addEventListener('click', () => this.prevStep());
    const tak = document.getElementById('toggleApiKeyBtn'),
      tst = document.getElementById('testApiKeyBtn'),
      aki = document.getElementById('apiKeyInput'),
      oak = document.getElementById('openApiKeyPage'),
      ol = document.getElementById('outputLanguage'),
      aa = document.getElementById('autoAnalyze'),
      es = document.getElementById('enableSegments'),
      os = document.getElementById('openSettingsBtn'),
      fb = document.getElementById('finishBtn');
    if (tak) tak?.addEventListener('click', this.toggleApiKeyVisibility.bind(this));
    if (tst) tst?.addEventListener('click', this.testApiKey.bind(this));
    if (aki) aki?.addEventListener('input', this.onApiKeyInput.bind(this));
    if (oak)
      oak?.addEventListener('click', () =>
        chrome.tabs.create({ url: 'https://aistudio.google.com/app/apikey' })
      );
    if (ol)
      ol?.addEventListener('change', e => this.saveSettings('ai.outputLanguage', e.target.value));
    if (aa)
      aa?.addEventListener('change', e =>
        this.saveSettings('automation.autoAnalyze', e.target.checked)
      );
    if (es)
      es?.addEventListener('change', e => this.saveSettings('segments.enabled', e.target.checked));
    if (os)
      os?.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
        window.close();
      });
    if (fb) fb?.addEventListener('click', () => this.completeOnboarding());
  }
  toggleApiKeyVisibility() {
    const i = document.getElementById('apiKeyInput');
    i.type = i.type === 'password' ? 'text' : 'password';
  }
  onApiKeyInput() {
    const s = document.getElementById('apiKeyStatus');
    s.className = 'status-message';
    s.textContent = '';
  }
  async testApiKey() {
    const i = document.getElementById('apiKeyInput'),
      b = document.getElementById('testApiKeyBtn'),
      s = document.getElementById('apiKeyStatus'),
      k = i.value.trim();
    if (!k) {
      s.className = 'status-message error';
      s.textContent = 'Please enter an API key';
      return;
    }
    b.disabled = true;
    b.textContent = 'Testing...';
    s.className = 'status-message loading';
    s.textContent = 'Connecting to Google AI...';
    try {
      const m = 'gemini-2.5-pro';
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${k}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Hello' }] }] }),
        }
      );
      if (!r.ok) {
        let em = 'Invalid API key or connection failed';
        try {
          const ed = await r.json();
          em = ed.error?.message || em;
        } catch (e) {
          em = `Connection failed(${r.status}: ${r.statusText})`;
        }
        throw new Error(em);
      }
      if (!(await this.saveSettings('ai.GAK', k))) throw new Error('API key was not saved');
      await chrome.storage.local.set({ GAK: k });
      s.className = 'status-message success';
      s.textContent = '✓ Connection successful! API key saved.';
      setTimeout(() => this.nextStep(), 1500);
    } catch (e) {
      console.error('Err:TestApiKey', e);
      s.className = 'status-message error';
      s.textContent = `✗ ${e.message}`;
    } finally {
      b.disabled = false;
      b.textContent = 'Test Connection';
    }
  }
  nextStep() {
    if (this.currentStep < this.totalSteps - 1) {
      this.currentStep++;
      this.updateUI();
    }
  }
  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.updateUI();
    }
  }
  updateUI() {
    const s = Array.from(document.querySelectorAll('.step')),
      d = Array.from(document.querySelectorAll('.step-dot')),
      pf = document.getElementById('progressFill'),
      bb = document.getElementById('backBtn'),
      nb = document.getElementById('nextBtn');
    s.forEach((st, i) => {
      st.classList.remove('active', 'prev');
      if (i === this.currentStep) st.classList.add('active');
      else if (i < this.currentStep) st.classList.add('prev');
    });
    d.forEach((dt, i) => {
      dt.classList.remove('active', 'completed');
      if (i === this.currentStep) dt.classList.add('active');
      else if (i < this.currentStep) dt.classList.add('completed');
    });
    pf.style.width = `${((this.currentStep + 1) / this.totalSteps) * 100}%`;
    bb.disabled = this.currentStep === 0;
    nb.style.display = this.currentStep === this.totalSteps - 1 ? 'none' : 'block';
    this.loadStepData();
  }
  async loadStepData() {
    if (this.currentStep === 1) {
      const i = document.getElementById('apiKeyInput');
      if (this.settings.ai?.GAK) i.value = this.settings.ai.GAK;
    } else if (this.currentStep === 2) {
      document.getElementById('outputLanguage').value =
        this.settings.ai?.outputLanguage || this.settings.ui?.outputLanguage || 'en';
      document.getElementById('autoAnalyze').checked =
        this.settings.automation?.autoAnalyze || false;
      document.getElementById('enableSegments').checked = this.settings.segments?.enabled !== false;
    }
  }
  async completeOnboarding() {
    try {
      if (await this.saveSettings('_meta.onboardingCompleted', true)) window.close();
    } catch (err) {
      console.error('Err:CompleteOnboarding', err);
    }
  }
}
document?.addEventListener('DOMContentLoaded', () => new OnboardingFlow());
