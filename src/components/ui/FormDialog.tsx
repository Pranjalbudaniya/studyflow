import React, { useEffect, useState } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';

interface FormDialogProps {
  open: boolean;
  title: string;
  dirty?: boolean;
  fullScreenMobile?: boolean;
  onClose: () => void;
  onSubmit?: (e: React.FormEvent) => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function FormDialog({
  open,
  title,
  dirty = false,
  fullScreenMobile = true,
  onClose,
  onSubmit,
  footer,
  children,
}: FormDialogProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmDiscard(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (dirty && !confirmDiscard) {
          setConfirmDiscard(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, dirty, confirmDiscard, onClose]);

  if (!open) return null;

  const requestClose = () => {
    if (dirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  return (
    <div
      className={`m3-dialog-backdrop ${fullScreenMobile ? 'm3-dialog-backdrop--fullscreen-mobile' : ''}`}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        className="m3-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="m3-dialog-header">
          <h2 className="t-title-large" style={{ margin: 0 }}>{title}</h2>
          <button
            type="button"
            className="sf-icon-btn m3-interactive"
            onClick={requestClose}
            aria-label="Close dialog"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        {confirmDiscard && (
          <div
            style={{
              padding: '10px 24px',
              backgroundColor: 'var(--md-sys-color-error-container)',
              color: 'var(--md-sys-color-on-error-container)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span className="t-body-medium">Discard unsaved changes?</span>
            <div className="sf-row" style={{ gap: 8 }}>
              <Button size="sm" variant="text" onClick={() => setConfirmDiscard(false)}>
                Keep editing
              </Button>
              <Button size="sm" variant="danger" onClick={onClose}>
                Discard
              </Button>
            </div>
          </div>
        )}

        {onSubmit ? (
          <form
            onSubmit={onSubmit}
            style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
          >
            <div className="m3-dialog-body">{children}</div>
            {footer && <div className="m3-dialog-footer">{footer}</div>}
          </form>
        ) : (
          <>
            <div className="m3-dialog-body">{children}</div>
            {footer && <div className="m3-dialog-footer">{footer}</div>}
          </>
        )}
      </div>
    </div>
  );
}
