import { AutoSave } from '../../extension/options/modules/auto-save.js';

describe('AutoSave input selectors', () => {
  let settingsManager;
  let autoSave;

  beforeEach(() => {
    vi.useFakeTimers();
    settingsManager = { update: vi.fn().mockResolvedValue() };
    autoSave = new AutoSave(settingsManager, 100);
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('uses the selector property for input and change events', async () => {
    document.body.innerHTML = '<input id="custom-selector" value="first">';
    autoSave.attachToAll({
      testSetting: { path: 'test.setting', selector: '#custom-selector' },
    });
    const input = document.getElementById('custom-selector');
    input.dispatchEvent(new Event('input'));
    await vi.runAllTimersAsync();
    expect(settingsManager.update).toHaveBeenLastCalledWith('test.setting', 'first');
    input.value = 'second';
    input.dispatchEvent(new Event('change'));
    await vi.runAllTimersAsync();
    expect(settingsManager.update).toHaveBeenLastCalledWith('test.setting', 'second');
  });

  it('falls back to the configured ID when no selector is provided', async () => {
    document.body.innerHTML = '<input id="defaultSetting" value="value">';
    autoSave.attachToAll({ defaultSetting: { path: 'default.setting' } });
    document.getElementById('defaultSetting').dispatchEvent(new Event('change'));
    await vi.runAllTimersAsync();
    expect(settingsManager.update).toHaveBeenCalledWith('default.setting', 'value');
  });
});
