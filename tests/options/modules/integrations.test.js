import { IntegrationsSettings } from '../../../extension/options/modules/integrations.js';
import { SettingsManager } from '../../../extension/options/modules/settings-manager.js';

describe('IntegrationsSettings', () => {
  let manager, notifications, integrations;
  beforeEach(() => {
    document.body.innerHTML = '<input id="api-tmdb-key"><input type="checkbox" id="api-tmdb-enabled">';
    manager = new SettingsManager();
    manager.settings = manager.getDefaults();
    notifications = { show: vi.fn() };
    integrations = new IntegrationsSettings(manager, notifications);
    chrome.storage.sync.set.mockResolvedValue();
  });
  afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks(); });
  it('loads existing values and persists an edited integration', async () => {
    manager.settings.integrations = { tmdb: { apiKey: 'synthetic-key', enabled: false } };
    integrations.init();
    expect(document.getElementById('api-tmdb-key').value).toBe('synthetic-key');
    expect(document.getElementById('api-tmdb-enabled').checked).toBe(false);
    document.getElementById('api-tmdb-enabled').checked = true;
    await integrations.save();
    expect(manager.get('integrations.tmdb.enabled')).toBe(true);
    expect(notifications.show).toHaveBeenCalledWith('Integration settings saved', 'success');
  });
  it('preserves previous integration values when persistence fails', async () => {
    manager.settings.integrations = { tmdb: { apiKey: 'synthetic-key', enabled: false } };
    integrations.init();
    chrome.storage.sync.set.mockRejectedValueOnce(new Error('Synthetic storage unavailable'));
    document.getElementById('api-tmdb-enabled').checked = true;
    await integrations.save();
    expect(manager.get('integrations.tmdb.enabled')).toBe(false);
    expect(notifications.show).toHaveBeenCalledWith('Failed to save integration settings', 'error');
  });
});
