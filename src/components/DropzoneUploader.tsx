import { useRef, useState, type DragEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import type { UploadedMediaInfo } from '../types/portfolio';
import { uploadMediaFile } from '../utils/api';

interface DropzoneUploaderProps {
  accept: string;
  label: string;
  hint: string;
  compact?: boolean;
  onUploaded: (info: UploadedMediaInfo) => void;
}

export function DropzoneUploader({
  accept,
  label,
  hint,
  compact = false,
  onUploaded,
}: DropzoneUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  async function processFile(file: File | undefined) {
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);
    try {
      const info = await uploadMediaFile(file, setProgress);
      onUploaded(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    void processFile(file);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`cursor-pointer rounded-xl border border-dashed transition-all ${
        compact ? 'px-4 py-3.5' : 'px-5 py-6'
      } ${
        dragging
          ? 'border-[#8b5cf6] bg-[#6d28d9]/15'
          : 'border-[#3a3352] bg-[#161322] hover:border-[#6d28d9] hover:bg-[#1b172a]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          void processFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6d28d9]/20 text-[#a78bfa]">
          <UploadCloud className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-white">
            {uploading ? `Uploading & processing... ${progress}%` : label}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#9b93b5]">{hint}</p>
        </div>
      </div>

      {uploading && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#29233d]">
          <div
            className="h-full rounded-full bg-[#7c3aed] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-[11px] font-medium text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
