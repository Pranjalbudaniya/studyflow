import { useEffect, useState } from 'react';
import {
  downloadTextFile,
  getStorageDiagnostics,
  subscribeStorageDiagnostics,
} from '../../lib/storage';
import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

export function StorageBanner() {
  const [diag, setDiag] = useState(getStorageDiagnostics);
  const resetAllData = useStore((s) => s.resetAllData);

  useEffect(() => {
    setDiag(getStorageDiagnostics());
    return subscribeStorageDiagnostics(() => {
      setDiag(getStorageDiagnostics());
    });
  }, []);

  if (diag.health === 'ok') return null;

  return (
    <div className="sf-system-banner" role="alert">
      <div className="sf-row" style={{ gap: 10, flex: 1, minWidth: 220 }}>
        <Icon name="warning" filled size={22} />
        <span className="t-body-medium">
          {diag.health === 'corrupt'
            ? 'Stored StudyFlow data appears corrupted. Download a raw backup or reset to recover.'
            : diag.health === 'quota'
              ? 'Browser storage quota exceeded — running in memory. Changes won’t be saved until space is freed.'
              : 'Browser storage is unavailable (private mode or blocked). Running in memory — changes won’t be saved.'}
        </span>
      </div>
      {diag.health === 'corrupt' && (
        <div className="sf-row" style={{ gap: 8 }}>
          {diag.corruptRaw !== null && (
            <Button
              size="sm"
              variant="outlined"
              icon="download"
              onClick={() =>
                downloadTextFile(
                  `studyflow-corrupt-backup-${Date.now()}.txt`,
                  diag.corruptRaw ?? '',
                  'text/plain',
                )
              }
            >
              Download raw backup
            </Button>
          )}
          <Button size="sm" variant="danger" icon="restart_alt" onClick={resetAllData}>
            Reset
          </Button>
        </div>
      )}
    </div>
  );
}
