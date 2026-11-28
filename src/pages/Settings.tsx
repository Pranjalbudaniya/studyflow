import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useSnackbar } from '../components/ui/Snackbar';
import { useStore } from '../store/useStore';
import { SEED_PRESETS } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';

export default function Settings() {
  const { seedColor, setSeedColor, themeMode, setThemeMode } = useTheme();
  const loadDemoData = useStore((s) => s.loadDemoData);
  const resetAllData = useStore((s) => s.resetAllData);
  const { enqueueSnackbar } = useSnackbar();

  return (
    <div className="sf-stack">
      <Card>
        <h2 className="t-title-large">Appearance</h2>
        <div className="sf-row" style={{ marginTop: 12 }}>
          {(['light', 'dark', 'system'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`m3-chip ${themeMode === mode ? 'selected' : ''}`}
              onClick={() => setThemeMode(mode)}
            >
              {mode}
            </button>
          ))}
        </div>
        <div className="sf-row" style={{ marginTop: 12 }}>
          {SEED_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              className={`m3-chip ${seedColor.toUpperCase() === preset.hex ? 'selected' : ''}`}
              onClick={() => setSeedColor(preset.hex)}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: preset.hex,
                  display: 'inline-block',
                }}
              />
              {preset.name}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="t-title-large">Data</h2>
        <div className="sf-row" style={{ marginTop: 12 }}>
          <Button
            icon="dataset"
            onClick={() => {
              loadDemoData();
              enqueueSnackbar({ message: 'Demo data loaded' });
            }}
          >
            Load demo data
          </Button>
          <Button
            variant="outlined"
            icon="restart_alt"
            onClick={() => {
              resetAllData();
              enqueueSnackbar({ message: 'Workspace reset' });
            }}
          >
            Reset all data
          </Button>
        </div>
      </Card>
    </div>
  );
}
