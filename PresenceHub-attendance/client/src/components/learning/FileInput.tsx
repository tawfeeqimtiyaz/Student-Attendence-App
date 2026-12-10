// ============================================
// FileInput — a single-file picker with size/type checks
// ============================================

import React, { useRef } from 'react';
import { Paperclip, X } from 'lucide-react';
import { MAX_UPLOAD_MB } from '@college-erp/shared';
import { UPLOAD_ACCEPT } from '../../constants/learning';
import { formatBytes } from '../../utils/download';
import { Button, IconButton } from '../ui/Button';

interface FileInputProps {
  file: File | null;
  onChange: (file: File | null) => void;
  onError?: (message: string) => void;
  existingName?: string | null;
  id?: string;
}

export function FileInput({ file, onChange, onError, existingName, id }: FileInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_UPLOAD_MB * 1024 * 1024) {
      onError?.(`File is too large (max ${MAX_UPLOAD_MB} MB).`);
      return;
    }
    onChange(f);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={ref}
        id={id}
        type="file"
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <Button type="button" variant="secondary" size="sm" leftIcon={<Paperclip />} onClick={() => ref.current?.click()}>
        {file || existingName ? 'Replace file' : 'Attach file'}
      </Button>
      {file ? (
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] text-fg">
          <span className="truncate">{file.name}</span>
          <span className="text-xs text-fg-subtle">{formatBytes(file.size)}</span>
          <IconButton label="Remove file" icon={<X />} size="sm" onClick={() => onChange(null)} />
        </span>
      ) : existingName ? (
        <span className="truncate text-[13px] text-fg-subtle">Current: {existingName}</span>
      ) : (
        <span className="text-xs text-fg-subtle">PDF, DOCX, PPTX, text or code · max {MAX_UPLOAD_MB} MB</span>
      )}
    </div>
  );
}
