import { readFileSync } from 'node:fs';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import '../../extension/onboarding/onboarding.js';

const html = readFileSync('extension/onboarding/onboarding.html', 'utf8');
const settle = () => new Promise(resolve => setTimeout(resolve, 0));

beforeEach(async () => {
  document.body.innerHTML = html.match(/<body>([\s\S]*?)<\/body>/)[1];
  vi.clearAllMocks();
  chrome.storage.sync.get.mockResolvedValue({ config: { ai: { outputLanguage: 'fr' }, automation: { autoAnalyze: false }, segments: { enabled: false }, _meta: {} } });
  chrome.storage.sync.set.mockResolvedValue();
  window.close = vi.fn();
  document.dispatchEvent(new Event('DOMContentLoaded'));
  await settle();
});
afterEach(() => { vi.restoreAllMocks(); document.body.innerHTML = ''; });

const next = () => document.getElementById('nextBtn').click();

describe('onboarding page', () => {
  it('navigates forward and back within the four steps', () => {
    expect(document.querySelector('.step.active').dataset.step).toBe('0');
    expect(document.getElementById('backBtn').disabled).toBe(true);
    next();
    expect(document.querySelector('.step.active').dataset.step).toBe('1');
    document.getElementById('backBtn').click();
    expect(document.querySelector('.step.active').dataset.step).toBe('0');
  });
  it('loads and saves the same output language used by the settings page', async () => {
    next(); next();
    const language = document.getElementById('outputLanguage');
    expect(language.value).toBe('fr');
    language.value = 'de';
    language.dispatchEvent(new Event('change'));
    await settle();
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({ config: expect.objectContaining({ ai: { outputLanguage: 'de' } }) });
  });
  it('closes only after successful completion persistence', async () => {
    next(); next(); next();
    document.getElementById('finishBtn').click();
    await settle();
    expect(chrome.storage.sync.set).toHaveBeenCalledWith({ config: expect.objectContaining({ _meta: expect.objectContaining({ onboardingCompleted: true }) }) });
    expect(window.close).toHaveBeenCalledOnce();
  });
  it('keeps the page open and reports failed completion persistence', async () => {
    chrome.storage.sync.set.mockRejectedValueOnce(new Error('Synthetic storage unavailable'));
    next(); next(); next();
    document.getElementById('finishBtn').click();
    await settle();
    expect(window.close).not.toHaveBeenCalled();
    expect(document.getElementById('onboardingStatus').textContent).toContain('not saved');
  });
  it('rejects an empty API key without a provider request', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network forbidden in fixture'));
    next();
    document.getElementById('testApiKeyBtn').click();
    await settle();
    expect(document.getElementById('apiKeyStatus').textContent).toBe('Please enter an API key');
    expect(fetch).not.toHaveBeenCalled();
  });
});
