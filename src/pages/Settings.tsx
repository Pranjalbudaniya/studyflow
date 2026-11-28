import { AISettingsCard } from '../components/settings/AISettingsCard';
import { ImportExportCard } from '../components/settings/ImportExportCard';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';
import { formatMinutes } from '../lib/dates';
import { useStore } from '../store/useStore';
import { SEED_PRESETS } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';

export default function Settings() {
  const { seedColor, setSeedColor, themeMode, setThemeMode } = useTheme();
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  return (
    <div className="sf-stack">
      <Card>
        <div className="sf-stack" style={{ gap: 16 }}>
          <h2 className="t-title-large">Appearance &amp; Material You</h2>

          <div className="m3-field">
            <span className="m3-field-label">Theme mode</span>
            <div className="m3-segmented" role="group" aria-label="Theme mode">
              {(['light', 'dark', 'system'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`m3-segmented-btn ${themeMode === mode ? 'selected' : ''}`}
                  style={{ textTransform: 'capitalize' }}
                  onClick={() => setThemeMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="m3-field">
            <span className="m3-field-label">Dynamic seed color</span>
            <div className="sf-row" style={{ gap: 8 }}>
              {SEED_PRESETS.map((preset) => {
                const selected = seedColor.toUpperCase() === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    className={`m3-chip ${selected ? 'selected' : ''}`}
                    onClick={() => setSeedColor(preset.hex)}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: preset.hex,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                      }}
                    >
                      {selected && <Icon name="check" size={10} />}
                    </span>
                    {preset.name}
                  </button>
                );
              })}

              <label className="m3-chip" style={{ cursor: 'pointer' }}>
                <input
                  type="color"
                  value={seedColor}
                  aria-label="Custom seed color"
                  onChange={(e) => setSeedColor(e.target.value)}
                  style={{
                    width: 18,
                    height: 18,
                    border: 'none',
                    padding: 0,
                    background: 'transparent',
                  }}
                />
                Custom
              </label>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="sf-stack" style={{ gap: 16 }}>
          <h2 className="t-title-large">Study goals &amp; Pomodoro</h2>

          <div className="sf-grid-2">
            <div className="m3-field">
              <span className="m3-field-label">Week starts on</span>
              <div className="m3-segmented" role="group" aria-label="Week start day">
                <button
                  type="button"
                  className={`m3-segmented-btn ${settings.weekStartsOn === 1 ? 'selected' : ''}`}
                  onClick={() => updateSettings({ weekStartsOn: 1 })}
                >
                  Monday
                </button>
                <button
                  type="button"
                  className={`m3-segmented-btn ${settings.weekStartsOn === 0 ? 'selected' : ''}`}
                  onClick={() => updateSettings({ weekStartsOn: 0 })}
                >
                  Sunday
                </button>
              </div>
            </div>

            <div className="m3-field">
              <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="set-daily-goal" className="m3-field-label">
                  Daily study goal
                </label>
                <span className="t-title-small" style={{ color: 'var(--md-sys-color-primary)' }}>
                  {formatMinutes(settings.dailyGoalMin)}
                </span>
              </div>
              <input
                id="set-daily-goal"
                type="range"
                min={30}
                max={600}
                step={15}
                value={settings.dailyGoalMin}
                onChange={(e) =>
                  updateSettings({ dailyGoalMin: Number(e.target.value) })
                }
                style={{ width: '100%', accentColor: 'var(--md-sys-color-primary)' }}
              />
            </div>
          </div>

          <div className="sf-grid-4">
            <div className="m3-field">
              <label htmlFor="pomo-focus" className="m3-field-label">
                Focus (min)
              </label>
              <input
                id="pomo-focus"
                type="number"
                min={5}
                max={120}
                className="m3-input"
                value={settings.pomodoro.focus}
                onChange={(e) =>
                  updateSettings({
                    pomodoro: {
                      ...settings.pomodoro,
                      focus: Math.max(5, Math.min(120, Number(e.target.value) || 25)),
                    },
                  })
                }
              />
            </div>
            <div className="m3-field">
              <label htmlFor="pomo-short" className="m3-field-label">
                Short break (min)
              </label>
              <input
                id="pomo-short"
                type="number"
                min={1}
                max={60}
                className="m3-input"
                value={settings.pomodoro.short}
                onChange={(e) =>
                  updateSettings({
                    pomodoro: {
                      ...settings.pomodoro,
                      short: Math.max(1, Math.min(60, Number(e.target.value) || 5)),
                    },
                  })
                }
              />
            </div>
            <div className="m3-field">
              <label htmlFor="pomo-long" className="m3-field-label">
                Long break (min)
              </label>
              <input
                id="pomo-long"
                type="number"
                min={5}
                max={90}
                className="m3-input"
                value={settings.pomodoro.long}
                onChange={(e) =>
                  updateSettings({
                    pomodoro: {
                      ...settings.pomodoro,
                      long: Math.max(5, Math.min(90, Number(e.target.value) || 15)),
                    },
                  })
                }
              />
            </div>
            <div className="m3-field">
              <label htmlFor="pomo-cycles" className="m3-field-label">
                Cycles before long
              </label>
              <input
                id="pomo-cycles"
                type="number"
                min={1}
                max={10}
                className="m3-input"
                value={settings.pomodoro.cyclesBeforeLong}
                onChange={(e) =>
                  updateSettings({
                    pomodoro: {
                      ...settings.pomodoro,
                      cyclesBeforeLong: Math.max(1, Math.min(10, Number(e.target.value) || 4)),
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      </Card>

      <AISettingsCard />

      <ImportExportCard />
    </div>
  );
}
