import React, { useRef, useState } from 'react';
import { todayKey } from '../../lib/dates';
import {
  MAX_IMPORT_BYTES,
  StudyFlowExportSchema,
  type StudyFlowExport,
} from '../../lib/schemas';
import { downloadTextFile } from '../../lib/storage';
import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { FormDialog } from '../ui/FormDialog';
import { useSnackbar } from '../ui/Snackbar';

export function ImportExportCard() {
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const tasks = useStore((s) => s.tasks);
  const blocks = useStore((s) => s.blocks);
  const exams = useStore((s) => s.exams);
  const settings = useStore((s) => s.settings);

  const loadDemoData = useStore((s) => s.loadDemoData);
  const loadStressData = useStore((s) => s.loadStressData);
  const resetAllData = useStore((s) => s.resetAllData);
  const replaceImportedData = useStore((s) => s.replaceImportedData);
  const mergeImportedData = useStore((s) => s.mergeImportedData);
  const { enqueueSnackbar } = useSnackbar();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importCandidate, setImportCandidate] = useState<StudyFlowExport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleExport = () => {
    // Explicitly export app state only — NEVER include studyflow-ai API key
    const payload: StudyFlowExport = {
      version: 1,
      subjects,
      sessions,
      tasks,
      blocks,
      exams,
      settings,
    };
    downloadTextFile(
      `studyflow-backup-${todayKey()}.json`,
      JSON.stringify(payload, null, 2),
    );
    enqueueSnackbar({ message: 'Exported StudyFlow JSON backup (API key excluded)' });
  };

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_IMPORT_BYTES) {
      setImportError('File exceeds the 5 MB import size limit.');
      return;
    }

    try {
      const text = await file.text();
      const json: unknown = JSON.parse(text);
      const parsed = StudyFlowExportSchema.safeParse(json);
      if (!parsed.success) {
        const firstIssue = parsed.error.issues[0];
        setImportError(
          `Invalid backup schema at "${firstIssue?.path.join('.') || 'root'}": ${firstIssue?.message ?? 'Validation failed'}`,
        );
        return;
      }
      setImportCandidate(parsed.data);
    } catch {
      setImportError('Could not parse JSON file. Select a valid StudyFlow backup.');
    }
  };

  return (
    <>
      <Card>
        <div className="sf-stack" style={{ gap: 12 }}>
          <div>
            <h2 className="t-title-large">Data &amp; backups</h2>
            <p className="t-body-small" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
              Export or import your study data as JSON (max 5 MB). Your AI key is never exported.
            </p>
          </div>

          <div className="sf-row">
            <Button variant="tonal" icon="download" onClick={handleExport}>
              Export JSON
            </Button>
            <Button
              variant="outlined"
              icon="upload"
              onClick={() => fileInputRef.current?.click()}
            >
              Import JSON
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFilePicked}
              className="sr-only"
              aria-label="Import StudyFlow JSON file"
            />
          </div>

          {importError && (
            <div
              role="alert"
              className="t-body-small"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--md-sys-shape-corner-small)',
                backgroundColor: 'var(--md-sys-color-error-container)',
                color: 'var(--md-sys-color-on-error-container)',
              }}
            >
              {importError}
            </div>
          )}

          <div className="sf-row" style={{ paddingTop: 6, borderTop: '1px solid var(--md-sys-color-outline-variant)' }}>
            <Button
              icon="dataset"
              onClick={() => {
                loadDemoData();
                enqueueSnackbar({ message: 'Loaded 8 weeks of demo data' });
              }}
            >
              Load demo data
            </Button>
            <Button
              variant="outlined"
              icon="speed"
              onClick={() => {
                loadStressData();
                enqueueSnackbar({ message: 'Loaded 5,000 stress-test sessions' });
              }}
            >
              Load stress data (5,000 sessions)
            </Button>
            <Button
              variant="text"
              style={{ color: 'var(--md-sys-color-error)' }}
              icon="delete_forever"
              onClick={() => setConfirmResetOpen(true)}
            >
              Reset all data
            </Button>
          </div>
        </div>
      </Card>

      <FormDialog
        open={importCandidate !== null}
        title="Import StudyFlow backup"
        fullScreenMobile={false}
        onClose={() => setImportCandidate(null)}
        footer={
          <>
            <Button variant="text" onClick={() => setImportCandidate(null)}>
              Cancel
            </Button>
            <Button
              variant="tonal"
              onClick={() => {
                if (!importCandidate) return;
                mergeImportedData(importCandidate);
                setImportCandidate(null);
                enqueueSnackbar({ message: 'Merged backup into existing data' });
              }}
            >
              Merge
            </Button>
            <Button
              onClick={() => {
                if (!importCandidate) return;
                replaceImportedData(importCandidate);
                setImportCandidate(null);
                enqueueSnackbar({ message: 'Replaced workspace with imported backup' });
              }}
            >
              Replace all
            </Button>
          </>
        }
      >
        {importCandidate && (
          <div className="sf-stack" style={{ gap: 8 }}>
            <p className="t-body-medium" style={{ margin: 0 }}>
              Backup validated! Choose whether to merge new items with your current data or replace everything:
            </p>
            <ul style={{ margin: 0, paddingLeft: 20 }} className="t-body-medium">
              <li>{importCandidate.subjects.length} subjects</li>
              <li>{importCandidate.sessions.length} study sessions</li>
              <li>{importCandidate.tasks.length} tasks</li>
              <li>{importCandidate.blocks.length} timetable blocks</li>
              <li>{importCandidate.exams.length} exams</li>
            </ul>
          </div>
        )}
      </FormDialog>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset all StudyFlow data?"
        description="This permanently clears all subjects, sessions, tasks, timetable blocks, and exams from this browser."
        confirmLabel="Reset everything"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetAllData();
          enqueueSnackbar({ message: 'All workspace data reset' });
        }}
      />
    </>
  );
}
