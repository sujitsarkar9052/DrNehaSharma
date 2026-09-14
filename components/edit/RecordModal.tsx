"use client";

// ONE generic modal for every editable entity (profile, texts, blocks,
// publications). Field rendering + validation rules come from edit-schema,
// so adding a new section never means a new modal component.
//
// The dialog is portaled to document.body: edit controls often live inside
// <p> or <a> elements where a <div> overlay would be invalid HTML and break
// hydration. React-event bubbling still flows through the portal, so the
// stopPropagation guards below keep working.
import { useState, useSyncExternalStore } from "react";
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

const IMAGE_MIME = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];

function FieldInput({
  def,
  value,
  fileName,
  onChange,
  onFile,
}: {
  def: FieldDef;
  value: string | boolean;
  fileName: string | null;
  onChange: (value: string | boolean) => void;
  onFile: (file: File | null) => void;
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
    const currentUrl = typeof value === "string" ? value : "";
    return (
      <label className="em-field">
        <span className="em-label">{def.label}</span>
        {currentUrl && !fileName && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="em-image-preview" src={currentUrl} alt="Current" />
        )}
        {fileName && <span className="em-file-name">New: {fileName}</span>}
        <input
          type="file"
          accept={IMAGE_MIME.join(",")}
          onChange={(event) => onFile(event.target.files?.[0] ?? null)}
        />
        {def.help && <small className="em-help">{def.help}</small>}
      </label>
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
      <input
        type={def.type === "url" ? "url" : "text"}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        maxLength={def.maxLength}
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
      else seed[def.name] = typeof raw === "string" ? raw : "";
    }
    return seed;
  });
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [fileNames, setFileNames] = useState<Record<string, string | null>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Portal only after hydration: server and first client render output
  // nothing (matching HTML), then the dialog mounts into document.body.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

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
        const imageFields = (schema?.fields ?? []).filter((f) => f.type === "image");
        const filePayload: Record<string, File | null> = {};
        for (const f of imageFields) filePayload[f.name] = files[f.name] ?? null;
        const stringValues: Record<string, string> = {};
        for (const [k, v] of Object.entries(values))
          if (typeof v === "string") stringValues[k] = v;
        result = await saveProfileAction({
          portfolioId,
          values: stringValues,
          profileImage: filePayload.profileImageUrl ?? null,
          bannerImage: filePayload.bannerImageUrl ?? null,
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
        });
      }
      if (!result.ok) {
        // Keep the user's values; show the problem (spec: no data loss).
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
        <form onSubmit={save}>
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
                fileName={fileNames[def.name] ?? null}
                onChange={(value) => setValues((prev) => ({ ...prev, [def.name]: value }))}
                onFile={(file) => {
                  setFiles((prev) => ({ ...prev, [def.name]: file }));
                  setFileNames((prev) => ({ ...prev, [def.name]: file?.name ?? null }));
                }}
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
