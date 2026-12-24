import { describe, it, expect, vi, afterEach } from 'vitest';
import { SettingsManager } from '../../extension/options/modules/settings-manager.js';
import { AutoSave } from '../../extension/options/modules/auto-save.js';
import { AdvancedSettings } from '../../extension/options/modules/advanced.js';

const fresh = () => {
  const manager = new SettingsManager();
  manager.settings = manager.getDefaults();
  chrome.storage.sync.set.mockResolvedValue();
  return manager;
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete Object.prototype.polluted;
  document.body.innerHTML = '';
});

describe('settings safety', () => {
  it('exports portable preferences without credentials or private prompts', () => {
    const manager = fresh();
    manager.settings.ai.GAK = 'synthetic-secret';
    manager.settings.ai.apiKey = 'synthetic-secret';
    manager.settings.ai.customPrompt = 'synthetic-private';
    manager.settings.ai.baseUrl = 'https://synthetic-private.invalid';
    manager.settings.externalApis.tmdb.key = 'synthetic-secret';
    manager.settings.integrations = { igdb: { accessToken: 'synthetic-secret', clientId: 'synthetic-secret', enabled: false } };
    manager.settings.unknown = 'synthetic-private';
    manager.settings.ai.outputLanguage = 'fr';
    const exported = manager.export();
    expect(exported).not.toMatch(/synthetic-secret|synthetic-private/);
    expect(JSON.parse(exported).ai.outputLanguage).toBe('fr');
    expect(manager.get('ai.GAK')).toBe('synthetic-secret');
  });

  it('keeps the previous state when import persistence fails', async () => {
    const manager = fresh();
    manager.settings.ai.outputLanguage = 'fr';
    const before = structuredClone(manager.get());
    chrome.storage.sync.set.mockRejectedValueOnce(new Error('synthetic storage rejection'));
    expect(await manager.import('{"ai":{"outputLanguage":"de"}}')).toBe(false);
    expect(manager.get()).toEqual(before);
  });

  it('keeps the previous state when update or reset persistence fails', async () => {
    const manager = fresh();
    manager.settings.ai.outputLanguage = 'fr';
    const before = structuredClone(manager.get());
    chrome.storage.sync.set.mockRejectedValueOnce(new Error('synthetic storage rejection'));
    await expect(manager.update('ai.outputLanguage', 'de')).rejects.toThrow();
    expect(manager.get()).toEqual(before);
    chrome.storage.sync.set.mockRejectedValueOnce(new Error('synthetic storage rejection'));
    await expect(manager.reset()).rejects.toThrow();
    expect(manager.get()).toEqual(before);
  });

  it('rejects non-object imports and prototype-changing input without saving', async () => {
    const manager = fresh();
    chrome.storage.sync.set.mockClear();
    for (const input of ['null', '[]', '42', '{"__proto__":{"polluted":true}}']) {
      expect(await manager.import(input)).toBe(false);
    }
    expect(chrome.storage.sync.set).not.toHaveBeenCalled();
    expect({}.polluted).toBeUndefined();
  });

  it('merges imported preferences with defaults and preserves existing credentials', async () => {
    const manager = fresh();
    manager.settings.ai.GAK = 'synthetic-secret';
    expect(await manager.import('{"ai":{"outputLanguage":"fr"}}')).toBe(true);
    expect(manager.get('ai.GAK')).toBe('synthetic-secret');
    expect(manager.get('segments.categories.sponsor.action')).toBe('skip');
    expect(manager.get('ai.outputLanguage')).toBe('fr');
  });

  it('saves distinct controls within a debounce interval and debounces the same control', async () => {
    vi.useFakeTimers();
    const manager = fresh();
    const autoSave = new AutoSave(manager, 10);
    autoSave.save('ai.outputLanguage', 'fr');
    autoSave.save('ai.outputLanguage', 'de');
    autoSave.save('segments.enabled', true);
    await vi.runAllTimersAsync();
    expect(manager.get('ai.outputLanguage')).toBe('de');
    expect(manager.get('segments.enabled')).toBe(true);
  });

  it('initializes Advanced settings and downloads only the sanitized export', () => {
    document.body.innerHTML = '<input id="maxHistory"><button id="exportSettings"></button>';
    const manager = fresh();
    manager.settings.ai.GAK = 'synthetic-secret';
    const exported = vi.spyOn(manager, 'export');
    const create = vi.fn(() => 'blob:synthetic');
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    new AdvancedSettings(manager, { attachToAll: vi.fn() }).init();
    document.getElementById('exportSettings').click();
    expect(exported).toHaveBeenCalledOnce();
    expect(document.getElementById('maxHistory').value).toBe('100');
    expect(create).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});
