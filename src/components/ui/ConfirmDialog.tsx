import { Button } from './Button';
import { FormDialog } from './FormDialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  danger = true,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <FormDialog
      open={open}
      title={title}
      fullScreenMobile={false}
      onClose={onCancel}
      footer={
        <>
          <Button variant="text" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant={danger ? 'danger' : 'filled'}
            onClick={() => {
              onConfirm();
              onCancel();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="t-body-medium" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
        {description}
      </p>
    </FormDialog>
  );
}
