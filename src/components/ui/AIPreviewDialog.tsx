import React from 'react';
import { Button } from './Button';
import { FormDialog } from './FormDialog';

export interface PreviewCandidate {
  id: string;
  label: string;
  detail?: string;
  badge?: string;
  badgeTone?: 'warning' | 'neutral';
}

interface AIPreviewDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  items: PreviewCandidate[];
  selectedIds: Set<string>;
  confirmLabel?: string;
  onToggle: (id: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  children?: React.ReactNode;
}

export function AIPreviewDialog({
  open,
  title,
  subtitle,
  items,
  selectedIds,
  confirmLabel = 'Add selected',
  onToggle,
  onClose,
  onConfirm,
  children,
}: AIPreviewDialogProps) {
  return (
    <FormDialog
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button
            icon="check"
            disabled={selectedIds.size === 0}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel} ({selectedIds.size})
          </Button>
        </>
      }
    >
      {subtitle && (
        <p className="t-body-medium" style={{ margin: 0, color: 'var(--md-sys-color-on-surface-variant)' }}>
          {subtitle}
        </p>
      )}
      {children}
      <div className="sf-stack" style={{ gap: 8 }}>
        {items.map((item) => {
          const checked = selectedIds.has(item.id);
          return (
            <label
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 'var(--md-sys-shape-corner-medium)',
                backgroundColor: 'var(--md-sys-color-surface)',
                border: checked
                  ? '1px solid var(--md-sys-color-primary)'
                  : '1px solid var(--md-sys-color-outline-variant)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(item.id)}
                style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--md-sys-color-primary)' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sf-row" style={{ gap: 8 }}>
                  <span className="t-title-small">{item.label}</span>
                  {item.badge && (
                    <span
                      className="t-label-small"
                      style={{
                        padding: '2px 8px',
                        borderRadius: 'var(--md-sys-shape-corner-small)',
                        backgroundColor:
                          item.badgeTone === 'warning'
                            ? 'var(--md-sys-color-error-container)'
                            : 'var(--md-sys-color-secondary-container)',
                        color:
                          item.badgeTone === 'warning'
                            ? 'var(--md-sys-color-on-error-container)'
                            : 'var(--md-sys-color-on-secondary-container)',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                {item.detail && (
                  <div className="t-body-small" style={{ marginTop: 2, color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {item.detail}
                  </div>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </FormDialog>
  );
}
