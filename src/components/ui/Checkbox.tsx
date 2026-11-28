import { Icon } from './Icon';

interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
  color?: string;
}

export function Checkbox({
  checked,
  onChange,
  ariaLabel,
  color = 'var(--md-sys-color-primary)',
}: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`m3-checkbox-btn ${checked ? 'checked' : ''}`}
      style={
        checked
          ? {
              backgroundColor: color,
              borderColor: color,
              color: 'var(--md-sys-color-on-primary)',
            }
          : undefined
      }
    >
      {checked && <Icon name="check" size={14} />}
    </button>
  );
}
