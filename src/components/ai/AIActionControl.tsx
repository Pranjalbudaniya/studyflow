import { Link } from 'react-router-dom';
import { useAIStore } from '../../store/aiStore';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface AIActionControlProps {
  label: string;
  icon?: string;
  loading: boolean;
  error: string | null;
  disabled?: boolean;
  onRun: () => void;
  onCancel: () => void;
  onClearError?: () => void;
}

export function AIActionControl({
  label,
  icon = 'auto_awesome',
  loading,
  error,
  disabled = false,
  onRun,
  onCancel,
  onClearError,
}: AIActionControlProps) {
  const hasKey = useAIStore((s) => s.settings.apiKey.trim().length > 0);

  if (!hasKey) {
    return (
      <Link
        to="/settings"
        className="m3-btn m3-btn--tonal m3-btn--sm m3-interactive"
        style={{ opacity: 0.72 }}
        title="Configure an API key in Settings to enable AI"
        aria-label="Add API key in Settings"
      >
        <Icon name="key" size={16} />
        <span>Add API key</span>
      </Link>
    );
  }

  return (
    <div className="sf-stack" style={{ gap: 8 }}>
      <div className="sf-row" style={{ gap: 8 }}>
        <Button
          size="sm"
          variant="tonal"
          icon={icon}
          disabled={disabled || loading}
          onClick={onRun}
        >
          {label}
        </Button>
        {loading && (
          <Button size="sm" variant="text" icon="close" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      {loading && (
        <md-linear-progress indeterminate style={{ width: '100%', minWidth: 180 }} />
      )}

      {error && (
        <div
          role="alert"
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--md-sys-shape-corner-small)',
            backgroundColor: 'var(--md-sys-color-error-container)',
            color: 'var(--md-sys-color-on-error-container)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span className="t-body-small">{error}</span>
          <div className="sf-row" style={{ gap: 4 }}>
            <Button size="sm" variant="text" onClick={onRun}>
              Retry
            </Button>
            {onClearError && (
              <Button size="sm" variant="text" onClick={onClearError}>
                Dismiss
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
