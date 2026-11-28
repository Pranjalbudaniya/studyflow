import { AISettingsCard } from '../components/settings/AISettingsCard';
import { ImportExportCard } from '../components/settings/ImportExportCard';
import { Card } from '../components/ui/Card';
import { ColorSwatchPicker } from '../components/ui/ColorSwatchPicker';
import { Slider } from '../components/ui/Slider';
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
        <div className="sf-stack" style={{ gap: 18 }}>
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
            <ColorSwatchPicker
              value={seedColor}
              presets={SEED_PRESETS}
              onChange={setSeedColor}
              ariaLabel="Dynamic seed color"
            />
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

            <Slider
              id="set-daily-goal"
              label="Daily study goal"
              valueText={formatMinutes(settings.dailyGoalMin)}
              value={settings.dailyGoalMin}
              min={30}
              max={600}
              step={15}
              onChange={(val) => updateSettings({ dailyGoalMin: val })}
            />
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
