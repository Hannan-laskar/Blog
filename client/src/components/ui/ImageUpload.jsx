import { useEffect, useId, useRef, useState } from 'react';
import axios from 'axios';
import { getErrorMessage } from '../../api/axios.js';
import { IMAGE_TYPES, MAX_IMAGE_SIZE, uploadImage } from '../../api/upload.api.js';
import Button from './Button.jsx';

const SHAPES = {
  // Post covers: same 16:9 as the cards
  rect: { frame: 'aspect-video w-full rounded-lg', image: 'rounded-lg' },
  // Avatars
  round: { frame: 'h-28 w-28 rounded-full', image: 'rounded-full' },
};

// Why a file can't be uploaded, or null if it's fine (the server checks again)
const checkFile = (file) => {
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP image';
  if (file.size > MAX_IMAGE_SIZE) {
    return `Image must be ${MAX_IMAGE_SIZE / 1024 / 1024} MB or smaller`;
  }
  return null;
};

/**
 * Pick, drop or replace an image; it's uploaded straight away and the parent
 * receives its URL. Controlled: `value` is the current URL ('' for none).
 *
 * @param {{
 *   value: string,
 *   onChange: (url: string) => void,
 *   label?: string,
 *   shape?: 'rect' | 'round',
 *   error?: string,
 *   hint?: string,
 *   disabled?: boolean,
 *   onUploadingChange?: (uploading: boolean) => void,
 * }} props
 *   `error` is the parent's (e.g. a form error); upload errors are shown here.
 *   `onUploadingChange` lets a form wait for the upload before saving.
 *
 * @example <ImageUpload label="Cover image" value={url} onChange={setUrl} />
 */
function ImageUpload({
  value,
  onChange,
  label,
  shape = 'rect',
  error,
  hint,
  disabled = false,
  onUploadingChange,
}) {
  const id = useId();
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const [progress, setProgress] = useState(null); // null = not uploading
  const [localPreview, setLocalPreview] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [broken, setBroken] = useState(false);

  const uploading = progress !== null;
  const shownError = uploadError || error;
  const { frame, image } = SHAPES[shape];

  // Cancel an upload that's still running if the component goes away
  useEffect(() => () => abortRef.current?.abort(), []);

  // The browser-side preview shown during the upload is only needed until then
  useEffect(() => {
    if (!localPreview) return;
    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const setUploading = (on) => {
    setProgress(on ? 0 : null);
    onUploadingChange?.(on);
  };

  const startUpload = async (file) => {
    setUploadError('');
    const problem = checkFile(file);
    if (problem) return setUploadError(problem);

    const controller = new AbortController();
    abortRef.current = controller;
    setLocalPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const url = await uploadImage(file, { onProgress: setProgress, signal: controller.signal });
      setBroken(false);
      onChange(url);
    } catch (err) {
      // Cancelled on purpose: not an error
      if (!axios.isCancel(err)) setUploadError(getErrorMessage(err));
    } finally {
      abortRef.current = null;
      setLocalPreview(null);
      setUploading(false);
    }
  };

  const openPicker = () => inputRef.current?.click();

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    // Reset, so choosing the same file again still fires a change
    e.target.value = '';
    if (file) startUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer?.files?.[0];
    if (file) startUpload(file);
  };

  const dropHandlers = {
    onDragOver: (e) => {
      e.preventDefault();
      if (!disabled && !uploading) setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: handleDrop,
  };

  const previewSrc = localPreview || value;
  const messageId = `${id}-message`;

  return (
    <div>
      {label && (
        <p id={`${id}-label`} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileInput}
        disabled={disabled || uploading}
      />

      <div className={shape === 'round' ? 'flex items-center gap-5' : ''}>
        {previewSrc ? (
          // Preview: the uploaded image, or the picked file while it uploads
          <div
            className={`relative shrink-0 overflow-hidden bg-gray-100 ${frame}`}
            {...dropHandlers}
          >
            {broken && !localPreview ? (
              <div className="flex h-full items-center justify-center p-2 text-center text-xs text-gray-500">
                Couldn&apos;t show this image
              </div>
            ) : (
              <img
                src={previewSrc}
                alt={label ? `${label} preview` : 'Image preview'}
                onError={() => !localPreview && setBroken(true)}
                className={`h-full w-full object-cover ${image} ${uploading ? 'opacity-60' : ''}`}
              />
            )}
            {dragging && <div className={`absolute inset-0 bg-brand-600/20 ${image}`} />}
          </div>
        ) : (
          // Empty: the drop zone, which is also a button
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            aria-labelledby={label ? `${id}-label` : undefined}
            aria-describedby={messageId}
            className={`flex shrink-0 flex-col items-center justify-center gap-1 border-2 border-dashed p-4 text-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60 ${frame} ${
              dragging
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : shownError
                  ? 'border-red-400 bg-white text-gray-600 hover:bg-gray-50'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400 hover:bg-gray-50'
            }`}
            {...dropHandlers}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-7 w-7 text-gray-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Zm10.5-11.25h.008v.008h-.008V9.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
              />
            </svg>
            <span className="font-medium text-brand-700">
              {shape === 'round' ? 'Upload' : 'Click to upload'}
            </span>
            {shape === 'rect' && <span className="text-xs">or drag and drop an image here</span>}
          </button>
        )}

        <div className={shape === 'round' ? 'min-w-0 flex-1' : 'mt-2'}>
          {uploading ? (
            <div className="flex items-center gap-3">
              <div
                role="progressbar"
                aria-label="Upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200"
              >
                <div
                  className="h-full rounded-full bg-brand-600 transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="w-10 text-right text-sm text-gray-600 tabular-nums">
                {progress}%
              </span>
              <Button variant="secondary" size="sm" onClick={() => abortRef.current?.abort()}>
                Cancel
              </Button>
            </div>
          ) : (
            value && (
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={openPicker} disabled={disabled}>
                  Replace
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setUploadError('');
                    onChange('');
                  }}
                  disabled={disabled}
                >
                  Remove
                </Button>
              </div>
            )
          )}

          <p
            id={messageId}
            role={uploadError ? 'alert' : undefined}
            className={`mt-1 text-sm ${shownError ? 'text-red-600' : 'text-gray-500'}`}
          >
            {shownError || hint || 'JPEG, PNG or WebP, up to 2 MB.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ImageUpload;
