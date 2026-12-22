"use client";

// ONE generic modal for every editable entity (profile, texts, blocks,
// publications). Field rendering + validation rules come from edit-schema,
// so adding a new section never means a new modal component.
//
// The dialog is portaled to document.body: edit controls often live inside
// <p> or <a> elements where a <div> overlay would be invalid HTML and break
// hydration.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  saveBlockAction,
  saveProfileAction,
  savePublicationAction,
  saveTextAction,
} from "@/lib/portfolio/actions";
import {
  BLOCK_SCHEMAS,
  PROFILE_SCHEMA,
  PUBLICATION_SCHEMA,
} from "@/lib/portfolio/edit-schema";
import type { EntitySchema, FieldDef } from "@/lib/portfolio/edit-schema";
import {
  ALLOWED_IMAGE_MIME_LIST,
  MAX_IMAGE_BYTES,
  safeImageSrc,
} from "@/lib/portfolio/validation";

type ModalKind = "block" | "publication" | "text" | "profile";

interface RecordModalProps {
  portfolioId: string;
  kind: ModalKind;
  section?: string;
  textKey?: string;
  recordId: string | null;
  title: string;
  initialValues: Record<string, unknown>;
  multiline?: boolean;
  onClose: () => void;
  onSaved: () => void;
}

function ImageFieldInput({
  def,
  currentUrl,
  file,
  removeExisting,
  allowRemove,
  onFile,
  onToggleRemove,
}: {
  def: FieldDef;
  currentUrl: string;
  file: File | null;
  removeExisting: boolean;
  allowRemove: boolean;
  onFile: (file: File | null, err: string | null) => void;
  onToggleRemove: (next: boolean) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updatePreview = (next: File | null) => {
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

  const safeCurrent = safeImageSrc(currentUrl);
  const shown = previewUrl ?? (!removeExisting ? safeCurrent : "");

  return (
    <div className="em-field">
      <span className="em-label">{def.label}</span>
      {shown && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="em-image-preview" src={shown} alt={file ? "New image preview" : "Current image"} />
      )}
      {file && (
        <div className="em-file-row">
          <span className="em-file-name">New: {file.name}</span>
          <button
            type="button"
            className="ic-btn"
            onClick={() => {
              updatePreview(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
              onFile(null, null);
            }}
          >
            Clear
          </button>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_LIST.join(",")}
        onChange={(event) => {
          const picked = event.target.files?.[0] ?? null;
          if (!picked) {
            updatePreview(null);
            onFile(null, null);
            return;
          }
          if (picked.type === "image/svg+xml" || /\.svg$/i.test(picked.name)) {
            updatePreview(null);
            onFile(null, "SVG uploads are disabled for security. Use PNG, JPG, WebP, or GIF.");
            event.target.value = "";
            return;
          }
          if (
            picked.type &&
            !(ALLOWED_IMAGE_MIME_LIST as readonly string[]).includes(picked.type)
          ) {
            updatePreview(null);
            onFile(null, "Only JPG, PNG, WebP, or GIF images are allowed.");
            event.target.value = "";
            return;
          }
          if (picked.size > MAX_IMAGE_BYTES) {
            updatePreview(null);
            onFile(null, "Image must be 5 MB or smaller.");
            event.target.value = "";
            return;
          }
          onToggleRemove(false);
          updatePreview(picked);
          onFile(picked, null);
        }}
      />
      {allowRemove && safeCurrent && !file && (
        <label className="em-check" style={{ fontWeight: 400, marginTop: 4 }}>
          <input
            type="checkbox"
            checked={removeExisting}
            onChange={(event) => onToggleRemove(event.target.checked)}
          />
          <span>Remove current image</span>
        </label>
      )}
      {def.help && <small className="em-help">{def.help}</small>}
    </div>
  );
}

function FieldInput({
  def,
  value,
  file,
  removeExisting,
  allowRemoveImage,
  onChange,
  onFile,
  onToggleRemoveImage,
}: {
  def: FieldDef;
  value: string | boolean;
  file: File | null;
  removeExisting: boolean;
  allowRemoveImage: boolean;
  onChange: (value: string | boolean) => void;
  onFile: (file: File | null, err: string | null) => void;
  onToggleRemoveImage: (next: boolean) => void;
}) {
  if (def.type === "checkbox") {
    return (
      <label className="em-field em-check">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          {def.label}
          {def.help && <small>{def.help}</small>}
        </span>
      </label>
    );
  }
  if (def.type === "image") {
    return (
      <ImageFieldInput
        def={def}
        currentUrl={typeof value === "string" ? value : ""}
        file={file}
        removeExisting={removeExisting}
        allowRemove={allowRemoveImage}
        onFile={onFile}
        onToggleRemove={onToggleRemoveImage}
      />
    );
  }
  if (def.type === "textarea" || def.type === "tags") {
    return (
      <label className="em-field">
        <span className="em-label">
          {def.label}
          {def.required && " *"}
        </span>
        <textarea
          rows={def.rows ?? 4}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          maxLength={def.maxLength}
          placeholder={def.type === "tags" ? "One per line" : undefined}
        />
        {def.help && <small className="em-help">{def.help}</small>}
      </label>
    );
  }
  return (
    <label className="em-field">
      <span className="em-label">
        {def.label}
        {def.required && " *"}
      </span>
      {/* Use type="text" with inputMode="url" so site-relative paths like /research
          pass browser submission and are strictly validated on the server. */}
      <input
        type="text"
        inputMode={def.type === "url" ? "url" : def.type === "number" ? "numeric" : "text"}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        maxLength={def.maxLength}
        placeholder={def.type === "url" ? "https://… or /research" : def.type === "number" ? "e.g. 2026" : undefined}
      />
      {def.help && <small className="em-help">{def.help}</small>}
    </label>
  );
}

export function RecordModal({
  portfolioId,
  kind,
  section,
  textKey,
  recordId,
  title,
  initialValues,
  multiline,
  onClose,
  onSaved,
}: RecordModalProps) {
  const schema: EntitySchema | null =
    kind === "block"
      ? (section ? BLOCK_SCHEMAS[section] ?? null : null)
      : kind === "publication"
        ? PUBLICATION_SCHEMA
        : kind === "profile"
          ? PROFILE_SCHEMA
          : null;

  const [values, setValues] = useState<Record<string, string | boolean>>(() => {
    const seed: Record<string, string | boolean> = {};
    if (kind === "text") {
      seed.value = typeof initialValues.value === "string" ? initialValues.value : "";
      return seed;
    }
    for (const def of schema?.fields ?? []) {
      const raw = initialValues[def.name];
      if (def.type === "checkbox") seed[def.name] = raw === true;
      else if (def.type === "tags")
        seed[def.name] = Array.isArray(raw) ? (raw as string[]).join("\n") : typeof raw === "string" ? raw : "";
      else if (def.type === "number")
        seed[def.name] = typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw : "";
      else seed[def.name] = typeof raw === "string" ? raw : "";
    }
    return seed;
  });
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [removeImages, setRemoveImages] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mounted, saving, onClose]);

  if (!mounted) return null;

  if (kind === "block" && !schema) {
    return createPortal(
      <div className="em-overlay" onClick={(event) => event.stopPropagation()}>
        <div className="em-modal" role="alertdialog" aria-label="Unsupported section">
          <p>Editing is not configured for this section.</p>
          <button type="button" className="pill-outline" onClick={onClose}>Close</button>
        </div>
      </div>,
      document.body
    );
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      let result: { ok: boolean; error?: string };
      if (kind === "text") {
        result = await saveTextAction({
          portfolioId,
          textKey: textKey ?? "",
          value: String(values.value ?? ""),
        });
      } else if (kind === "profile") {
        const stringValues: Record<string, string> = {};
        for (const [k, v] of Object.entries(values)) {
          if (typeof v === "string") stringValues[k] = v;
        }
        result = await saveProfileAction({
          portfolioId,
          values: stringValues,
          profileImage: files.profileImageUrl ?? null,
        });
      } else if (kind === "publication") {
        result = await savePublicationAction({
          id: recordId,
          portfolioId,
          values: { ...values },
        });
      } else {
        const imageField = schema?.fields.find((f) => f.type === "image");
        result = await saveBlockAction({
          id: recordId,
          portfolioId,
          section: section ?? "",
          values: { ...values },
          image: imageField ? (files[imageField.name] ?? null) : null,
          removeImage: imageField ? Boolean(removeImages[imageField.name]) : false,
        });
      }
      if (!result.ok) {
        setError(result.error ?? "Save failed.");
        setSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError("Save failed. Check your connection and try again.");
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="em-overlay"
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="em-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="em-modal-head">
          <h2>{title}</h2>
          <button type="button" className="close-nav" aria-label="Close editor" disabled={saving} onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={save} noValidate>
          {kind === "text" ? (
            multiline ? (
              <label className="em-field">
                <textarea
                  rows={6}
                  value={String(values.value ?? "")}
                  onChange={(event) => setValues({ value: event.target.value })}
                />
              </label>
            ) : (
              <label className="em-field">
                <input
                  type="text"
                  value={String(values.value ?? "")}
                  onChange={(event) => setValues({ value: event.target.value })}
                />
              </label>
            )
          ) : (
            schema?.fields.map((def) => (
              <FieldInput
                key={def.name}
                def={def}
                value={values[def.name] ?? (def.type === "checkbox" ? false : "")}
                file={files[def.name] ?? null}
                removeExisting={Boolean(removeImages[def.name])}
                allowRemoveImage={kind === "block"}
                onChange={(value) => setValues((prev) => ({ ...prev, [def.name]: value }))}
                onFile={(file, validationError) => {
                  setError(validationError);
                  setFiles((prev) => ({ ...prev, [def.name]: file }));
                }}
                onToggleRemoveImage={(next) =>
                  setRemoveImages((prev) => ({ ...prev, [def.name]: next }))
                }
              />
            ))
          )}
          {error && (
            <p className="em-error" role="alert">
              {error}
            </p>
          )}
          <div className="em-actions">
            <button type="button" className="pill-outline" disabled={saving} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pill" disabled={saving}>
              {saving ? "Saving…" : recordId ? "Save" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
