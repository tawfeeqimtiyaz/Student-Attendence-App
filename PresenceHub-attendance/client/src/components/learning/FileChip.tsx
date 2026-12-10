// ============================================
// FileChip — an attached file with an authenticated download action
// ============================================

import React, { useState } from 'react';
import { Download, Loader2, Paperclip } from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadFile, formatBytes } from '../../utils/download';
import { getErrorMessage } from '../../utils/errors';
import type { FileMeta } from '../../types/learning';
import { cn } from '../../utils/cn';

export function FileChip({ file, path, className }: { file: FileMeta; path: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const onClick = async () => {
    setBusy(true);
    try {
      await downloadFile(path, file.fileName, true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'The file could not be downloaded.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-card px-2.5 py-1.5 text-[13px] text-fg shadow-xs',
        'hover:border-line-strong hover:bg-subtle disabled:opacity-60',
        className
      )}
    >
      <Paperclip className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
      <span className="truncate">{file.fileName}</span>
      <span className="shrink-0 text-xs text-fg-subtle">{formatBytes(file.size)}</span>
      {busy ? <Loader2 className="size-3.5 shrink-0 animate-spin" /> : <Download className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />}
    </button>
  );
}
