import { useState } from 'react';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { Icon } from '../ui/Icon';

interface FocusRatingDialogProps {
  open: boolean;
  durationMin: number;
  onClose: () => void;
  onRate: (rating: 1 | 2 | 3 | 4 | 5) => void;
}

export function FocusRatingDialog({
  open,
  durationMin,
  onClose,
  onRate,
}: FocusRatingDialogProps) {
  const [selected, setSelected] = useState<1 | 2 | 3 | 4 | 5>(4);

  return (
    <FormDialog
      open={open}
      title="How was your focus?"
      fullScreenMobile={false}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Skip
          </Button>
          <Button
            icon="check"
            onClick={() => {
              onRate(selected);
              onClose();
            }}
          >
            Save rating
          </Button>
        </>
      }
    >
      <div className="sf-stack" style={{ gap: 12 }}>
        <p className="t-body-medium" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
          Logged {durationMin} min. Rate your focus from 1 (distracted) to 5 (deep flow):
        </p>
        <div className="m3-segmented" style={{ width: '100%' }}>
          {([1, 2, 3, 4, 5] as const).map((val) => (
            <button
              key={val}
              type="button"
              className={`m3-segmented-btn ${selected === val ? 'selected' : ''}`}
              style={{ flex: 1 }}
              onClick={() => setSelected(val)}
            >
              <Icon name="star" size={16} />
              <span>{val}</span>
            </button>
          ))}
        </div>
      </div>
    </FormDialog>
  );
}
