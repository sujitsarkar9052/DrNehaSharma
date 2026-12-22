"use client";

// Direct visual image editor rendered ONLY in /edit mode.
// Supports click-to-replace, drag-and-drop upload, live client preview,
// instant server sanitization feedback, and reset-to-default for site photos.
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  resetProfileImageAction,
  resetSiteImageAction,
  saveBlockImageAction,
  saveProfileImageAction,
  saveSiteImageAction,
} from "@/lib/portfolio/actions";
import {
  ALLOWED_IMAGE_MIME_LIST,
  MAX_IMAGE_BYTES,
  safeImageSrc,
} from "@/lib/portfolio/validation";

export type ImageTarget =
  | { kind: "profile"; portfolioId: string; defaultSrc?: string }
  | { kind: "site"; portfolioId: string; imageKey: string; defaultSrc?: string }
  | { kind: "block"; portfolioId: string; id: string };

export interface EditableImageProps {
  src: string;
  alt: string;
  label: string;
  target: ImageTarget;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  preload?: boolean;
  placeholderText?: string;
  buttonLabel?: string;
  wrapClassName?: string;
}

function shouldSkipOptimization(src: string): boolean {
  return src.startsWith("/api/media/") || src.toLowerCase().endsWith(".svg");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function EditableImage({
  src,
  alt,
  label,
  target,
  className,
  fill,
  width,
  height,
  sizes,
  preload,
  placeholderText = "No image",
  buttonLabel = "Change image",
  wrapClassName,
}: EditableImageProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const safeSrc = safeImageSrc(src);
  const canReset =
    (target.kind === "profile" || target.kind === "site") &&
    Boolean(target.defaultSrc) &&
    safeSrc !== target.defaultSrc;

  const replaceFile = (next: File | null) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    if (next) {
      const nextUrl = URL.createObjectURL(next);
      previewUrlRef.current = nextUrl;
      setPreviewUrl(nextUrl);
    } else {
      setPreviewUrl(null);
    }
    setFile(next);
  };

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        setOpen(false);
        replaceFile(null);
        setError(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving]);

  const closeModal = () => {
    if (saving) return;
    setOpen(false);
    replaceFile(null);
    setError(null);
    setDragging(false);
  };

  const selectFile = (candidate: File | null) => {
    setError(null);
    if (!candidate) {
      replaceFile(null);
      return;
    }
    if (candidate.type === "image/svg+xml" || /\.svg$/i.test(candidate.name)) {
      setError("SVG uploads are disabled for security. Please choose a PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (
      candidate.type &&
      !(ALLOWED_IMAGE_MIME_LIST as readonly string[]).includes(candidate.type)
    ) {
      setError("Please select a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (candidate.size > MAX_IMAGE_BYTES) {
      setError(`Image is too large (${formatBytes(candidate.size)}). Max allowed is 5 MB.`);
      return;
    }
    replaceFile(candidate);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Choose an image file first.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let result: { ok: boolean; error?: string };
      if (target.kind === "profile") {
        result = await saveProfileImageAction({
          portfolioId: target.portfolioId,
          image: file,
        });
      } else if (target.kind === "site") {
        result = await saveSiteImageAction({
          portfolioId: target.portfolioId,
          imageKey: target.imageKey,
          image: file,
        });
      } else {
        result = await saveBlockImageAction({
          portfolioId: target.portfolioId,
          id: target.id,
          image: file,
        });
      }
      if (!result.ok) {
        setError(result.error ?? "Upload failed.");
        setSaving(false);
        return;
      }
      setSaving(false);
      setOpen(false);
      replaceFile(null);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (target.kind === "block") return;
    setSaving(true);
    setError(null);
    try {
      const result =
        target.kind === "profile"
          ? await resetProfileImageAction({ portfolioId: target.portfolioId })
          : await resetSiteImageAction({
              portfolioId: target.portfolioId,
              imageKey: target.imageKey,
            });
      if (!result.ok) {
        setError(result.error ?? "Reset failed.");
        setSaving(false);
        return;
      }
      setSaving(false);
      setOpen(false);
      replaceFile(null);
      router.refresh();
    } catch {
      setError("Reset failed. Check your connection and try again.");
      setSaving(false);
    }
  };

  const displayUrl = previewUrl ?? safeSrc;

  return (
    <div
      className={`editable-image-wrap${fill ? " is-fill" : ""}${wrapClassName ? ` ${wrapClassName}` : ""}`}
    >
      {safeSrc ? (
        fill ? (
          <Image
            className={className}
            src={safeSrc}
            alt={alt}
            fill
            preload={preload}
            sizes={sizes}
            unoptimized={shouldSkipOptimization(safeSrc)}
          />
        ) : (
          <Image
            className={className}
            src={safeSrc}
            alt={alt}
            width={width ?? 200}
            height={height ?? 80}
            unoptimized={shouldSkipOptimization(safeSrc)}
          />
        )
      ) : (
        <div className="affiliation-logo-placeholder" role="img" aria-label={alt}>
          {placeholderText}
        </div>
      )}

      <button
        type="button"
        className="img-edit-btn"
        aria-label={`Change ${label}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setError(null);
          setOpen(true);
        }}
      >
        <span aria-hidden="true">✎</span> {buttonLabel}
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="em-overlay"
            onClick={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <div className="em-modal" role="dialog" aria-modal="true" aria-label={`Update ${label}`}>
              <div className="em-modal-head">
                <h2>Update {label}</h2>
                <button
                  type="button"
                  className="close-nav"
                  aria-label="Close image editor"
                  disabled={saving}
                  onClick={closeModal}
                >
                  ×
                </button>
              </div>

              <div
                className={`em-dropzone${dragging ? " is-dragging" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  const dropped = event.dataTransfer.files?.[0] ?? null;
                  selectFile(dropped);
                }}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    inputRef.current?.click();
                  }
                }}
              >
                {displayUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="em-dropzone-preview" src={displayUrl} alt={alt} />
                ) : (
                  <p className="em-dropzone-empty">No image uploaded yet</p>
                )}
                <p className="em-dropzone-hint">
                  {file ? (
                    <strong>
                      Selected: {file.name} ({formatBytes(file.size)})
                    </strong>
                  ) : (
                    <>
                      <strong>Click to choose</strong> or drag &amp; drop a new image here
                    </>
                  )}
                </p>
                <small className="em-help">
                  JPG, PNG, WebP or GIF · max 5 MB · re-encoded securely on upload (EXIF stripped, SVG disabled)
                </small>
                <input
                  ref={inputRef}
                  type="file"
                  className="em-hidden-file"
                  accept={ALLOWED_IMAGE_MIME_LIST.join(",")}
                  onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
                />
              </div>

              {error && (
                <p className="em-error" role="alert">
                  {error}
                </p>
              )}

              <div className="em-actions em-actions-split">
                <div>
                  {canReset && (
                    <button
                      type="button"
                      className="pill-outline"
                      disabled={saving}
                      onClick={() => void handleReset()}
                    >
                      Reset to default
                    </button>
                  )}
                </div>
                <div className="em-actions-right">
                  {file && (
                    <button
                      type="button"
                      className="pill-outline"
                      disabled={saving}
                      onClick={() => {
                        replaceFile(null);
                        setError(null);
                        if (inputRef.current) inputRef.current.value = "";
                      }}
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    className="pill-outline"
                    disabled={saving}
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="pill"
                    disabled={saving || !file}
                    onClick={() => void handleUpload()}
                  >
                    {saving ? "Uploading…" : "Save image"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
