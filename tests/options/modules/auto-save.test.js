import { AutoSave } from '../../../extension/options/modules/auto-save.js';

describe('AutoSave', () => {
  let settings, notifier, autoSave;
  beforeEach(() => {
    vi.useFakeTimers();
    settings = { update: vi.fn().mockResolvedValue() };
    notifier = { saving: vi.fn(), success: vi.fn(), error: vi.fn() };
    autoSave = new AutoSave(settings, 500, notifier);
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });
  it('saves after the delay and reports success', async () => {
    autoSave.save('ai.outputLanguage', 'fr');
    expect(settings.update).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(500);
    expect(settings.update).toHaveBeenCalledWith('ai.outputLanguage', 'fr');
    expect(notifier.success).toHaveBeenCalled();
  });
  it('reports persistence failure', async () => {
    settings.update.mockRejectedValue(new Error('Save failed'));
    autoSave.save('ai.outputLanguage', 'fr');
    await vi.runAllTimersAsync();
    expect(notifier.error).toHaveBeenCalledWith('Failed to save: Save failed');
  });
  it('debounces triggered callbacks', async () => {
    const first = vi.fn(), last = vi.fn();
    autoSave.trigger(first);
    autoSave.trigger(last);
    await vi.runAllTimersAsync();
    expect(first).not.toHaveBeenCalled();
    expect(last).toHaveBeenCalledOnce();
  });
  it('saves the transformed value from an input', async () => {
    document.body.innerHTML = '<input id="limit" value="25">';
    autoSave.attachToAll({ limit: { path: 'comments.limit', transform: Number } });
    document.getElementById('limit').dispatchEvent(new Event('input'));
    await vi.runAllTimersAsync();
    expect(settings.update).toHaveBeenCalledWith('comments.limit', 25);
  });
});
