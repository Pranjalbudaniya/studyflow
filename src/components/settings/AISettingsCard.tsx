import { useRef, useState } from 'react';
import { testAIConnection } from '../../lib/ai';
import {
  DEFAULT_AI_MODELS,
  maskApiKey,
  PROVIDER_LABELS,
  useAIStore,
} from '../../store/aiStore';
import type { AIProvider } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { useSnackbar } from '../ui/Snackbar';

export function AISettingsCard() {
  const settings = useAIStore((s) => s.settings);
  const setAISettings = useAIStore((s) => s.setAISettings);
  const removeApiKey = useAIStore((s) => s.removeApiKey);
  const { enqueueSnackbar } = useSnackbar();

  const [keyDraft, setKeyDraft] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const hasSavedKey = settings.apiKey.trim().length > 0;
  const activeKeyForTest = keyDraft.trim() || settings.apiKey.trim();

  const handleProviderChange = (provider: AIProvider) => {
    setAISettings({
      provider,
      model: DEFAULT_AI_MODELS[provider],
    });
    setTestResult(null);
  };

  const handleSaveKey = () => {
    const clean = keyDraft.trim();
    if (!clean) return;
    setAISettings({ apiKey: clean });
    setKeyDraft('');
    setShowKey(false);
    setTestResult(null);
    enqueueSnackbar({ message: `Saved API key (${maskApiKey(clean)}) locally` });
  };

  const handleTest = async () => {
    if (!activeKeyForTest || testing) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setTesting(true);
    setTestResult(null);
    try {
      await testAIConnection(
        { ...settings, apiKey: activeKeyForTest },
        ctrl.signal,
      );
      setTestResult({ ok: true, message: 'Connection verified — key and model responded.' });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Test request failed.',
      });
    } finally {
      setTesting(false);
      abortRef.current = null;
    }
  };

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 14 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <div className="sf-row" style={{ gap: 10 }}>
            <Icon name="psychology" size={24} style={{ color: 'var(--md-sys-color-primary)' }} />
            <div>
              <h2 className="t-title-large">AI assistant (BYOK)</h2>
              <p className="t-body-small" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
                Optional — bring your own API key for study plans, task breakdowns, topic generation, and coaching.
              </p>
            </div>
          </div>
          {hasSavedKey && (
            <span
              className="t-label-medium"
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--md-sys-shape-corner-full)',
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              Key saved: {maskApiKey(settings.apiKey)}
            </span>
          )}
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--md-sys-shape-corner-medium)',
            backgroundColor: 'var(--md-sys-color-surface-container-highest)',
            color: 'var(--md-sys-color-on-surface-variant)',
          }}
          className="t-body-small"
        >
          Your key is stored only in this browser and sent only to the provider you selected. It is never included in exports. Only the data needed for each action is sent, never your whole dataset.
        </div>

        <div className="sf-grid-2">
          <div className="m3-field">
            <label htmlFor="ai-provider" className="m3-field-label">
              Provider
            </label>
            <select
              id="ai-provider"
              className="m3-select"
              value={settings.provider}
              onChange={(e) => handleProviderChange(e.target.value as AIProvider)}
            >
              {(Object.keys(PROVIDER_LABELS) as AIProvider[]).map((prov) => (
                <option key={prov} value={prov}>
                  {PROVIDER_LABELS[prov]}
                </option>
              ))}
            </select>
          </div>

          <div className="m3-field">
            <label htmlFor="ai-model" className="m3-field-label">
              Model name
            </label>
            <input
              id="ai-model"
              type="text"
              className="m3-input"
              value={settings.model}
              onChange={(e) => setAISettings({ model: e.target.value })}
              placeholder={DEFAULT_AI_MODELS[settings.provider]}
            />
          </div>
        </div>

        {settings.provider === 'custom' && (
          <div className="m3-field">
            <label htmlFor="ai-baseurl" className="m3-field-label">
              OpenAI-compatible Base URL
            </label>
            <input
              id="ai-baseurl"
              type="url"
              className="m3-input"
              value={settings.baseUrl ?? ''}
              onChange={(e) => setAISettings({ baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
            />
          </div>
        )}

        <div className="m3-field">
          <label htmlFor="ai-key" className="m3-field-label">
            {hasSavedKey ? 'Replace API key' : 'API key'}
          </label>
          <div className="sf-row" style={{ flexWrap: 'nowrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
              <input
                id="ai-key"
                type={showKey ? 'text' : 'password'}
                className="m3-input"
                style={{ paddingRight: 44 }}
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder={
                  hasSavedKey
                    ? `Saved (${maskApiKey(settings.apiKey)}) — enter new key to replace`
                    : 'Paste your provider API key'
                }
                autoComplete="off"
              />
              <button
                type="button"
                className="sf-icon-btn"
                style={{
                  position: 'absolute',
                  right: 4,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 38,
                  height: 38,
                }}
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide API key input' : 'Show API key input'}
              >
                <Icon name={showKey ? 'visibility_off' : 'visibility'} size={18} />
              </button>
            </div>
            <Button
              variant="filled"
              icon="key"
              disabled={!keyDraft.trim()}
              onClick={handleSaveKey}
            >
              Save key
            </Button>
          </div>
        </div>

        <div className="sf-row">
          <Button
            variant="tonal"
            icon="auto_awesome"
            disabled={!activeKeyForTest || testing}
            onClick={handleTest}
          >
            Test key
          </Button>
          {testing && (
            <Button
              variant="text"
              icon="close"
              onClick={() => abortRef.current?.abort()}
            >
              Cancel
            </Button>
          )}
          {hasSavedKey && (
            <Button
              variant="outlined"
              icon="delete"
              onClick={() => {
                removeApiKey();
                setKeyDraft('');
                setTestResult(null);
                enqueueSnackbar({ message: 'Removed saved API key' });
              }}
            >
              Remove key
            </Button>
          )}
        </div>

        {testing && <md-linear-progress indeterminate style={{ width: '100%' }} />}

        {testResult && (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--md-sys-shape-corner-medium)',
              backgroundColor: testResult.ok
                ? 'var(--md-sys-color-primary-container)'
                : 'var(--md-sys-color-error-container)',
              color: testResult.ok
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-error-container)',
            }}
            className="t-body-small"
          >
            {testResult.message}
          </div>
        )}
      </div>
    </Card>
  );
}
