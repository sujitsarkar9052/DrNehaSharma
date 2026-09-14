"use client";

// Direct canvas text editing: click any prose on the page, type in place,
// blur (or Enter / Ctrl+Enter) to save. No popups for text.
//
// React + contentEditable discipline: the element is uncontrolled while
// editing (React never rewrites its children mid-edit — identical text
// reconciles to no DOM mutation), the last-saved value lives in a ref, and
// external updates only touch the DOM when NOT editing.
import { createElement, useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType } from "react";
import { useRouter } from "next/navigation";
import {
  saveBlockFieldAction,
  saveProfileFieldAction,
  savePublicationFieldAction,
  saveTextAction,
} from "@/lib/portfolio/actions";

export type CanvasTarget =
  | { kind: "block"; id: string; section: string; field: string }
  | { kind: "publication"; id: string; field: string }
  | { kind: "text"; portfolioId: string; textKey: string }
  | { kind: "profile"; portfolioId: string; field: string };

export interface InlineEditorProps {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  value: string;
  multiline?: boolean;
  label?: string;
  placeholder?: string;
  target: CanvasTarget;
}

async function persist(
  target: CanvasTarget,
  value: string
): Promise<{ ok: boolean; error?: string }> {
  switch (target.kind) {
    case "block":
      return saveBlockFieldAction({ id: target.id, field: target.field, value });
    case "publication":
      return savePublicationFieldAction({ id: target.id, field: target.field, value });
    case "text":
      return saveTextAction({ portfolioId: target.portfolioId, textKey: target.textKey, value });
    case "profile":
      return saveProfileFieldAction({ portfolioId: target.portfolioId, field: target.field, value });
  }
}

export function InlineEditor({
  as = "span",
  className,
  style,
  value,
  multiline = false,
  label,
  placeholder,
  target,
}: InlineEditorProps) {
  const router = useRouter();
  const ref = useRef<HTMLElement | null>(null);
  const savedRef = useRef(value);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEmpty, setIsEmpty] = useState(() => value.trim() === "");

  // External updates (e.g. after another control saves) sync the DOM,
  // but never while the user is typing.
  useEffect(() => {
    savedRef.current = value;
    if (!editing && ref.current && ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value, editing]);

  useEffect(
    () => () => {
      if (flashTimer.current) clearTimeout(flashTimer.current);
    },
    []
  );

  const readText = (): string => {
    const raw = ref.current?.innerText ?? "";
    const text = multiline ? raw.replace(/\r/g, "") : raw.replace(/[\r\n]+/g, " ");
    return text.replace(/[ \t]+\n/g, "\n").trim();
  };

  const exitEdit = () => {
    setEditing(false);
    if (ref.current) setIsEmpty(ref.current.innerText.trim() === "");
    ref.current?.blur();
  };

  const cancel = () => {
    if (ref.current) ref.current.innerText = savedRef.current;
    setIsEmpty(savedRef.current.trim() === "");
    setError(null);
    exitEdit();
  };

  const commit = async () => {
    if (!editing || saving) return;
    const text = readText();
    if (text === savedRef.current) {
      setError(null);
      exitEdit();
      return;
    }
    setSaving(true);
    setError(null);
    const result = await persist(target, text);
    setSaving(false);
    if (!result.ok) {
      // Keep the user's text in place and show the problem.
      setError(result.error ?? "Save failed.");
      return;
    }
    savedRef.current = text;
    setSavedFlash(true);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setSavedFlash(false), 1200);
    exitEdit();
    router.refresh();
  };

  const classes = [
    "canvas-idle",
    className ?? "",
    editing ? "canvas-editing" : "",
    saving ? "canvas-saving" : "",
    savedFlash ? "canvas-saved" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {createElement(as, {
        ref,
        className: classes,
        style,
        contentEditable: editing,
        suppressContentEditableWarning: true,
        spellCheck: false,
        title: label ? `Click to edit ${label}` : "Click to edit",
        "data-ph": editing && isEmpty ? (placeholder ?? "Type here…") : undefined,
        onInput: () => {
          if (ref.current) setIsEmpty(ref.current.innerText.trim() === "");
        },
        onClick: (event: React.MouseEvent) => {
          if (editing) return;
          // Never follow links or bubble into cards while entering edit mode.
          event.preventDefault();
          event.stopPropagation();
          setError(null);
          setEditing(true);
          requestAnimationFrame(() => ref.current?.focus());
        },
        onBlur: () => {
          void commit();
        },
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key === "Escape") {
            event.preventDefault();
            cancel();
          } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void commit();
          } else if (event.key === "Enter" && !multiline) {
            event.preventDefault();
            void commit();
          }
        },
        onPaste: (event: React.ClipboardEvent) => {
          // Plain text only — never inherit foreign formatting.
          event.preventDefault();
          const text = event.clipboardData.getData("text/plain");
          try {
            document.execCommand("insertText", false, multiline ? text : text.replace(/[\r\n]+/g, " "));
          } catch {
            // Older engine without execCommand: fall back to typing target.
            const selection = window.getSelection();
            if (!selection || selection.rangeCount === 0) return;
            selection.deleteFromDocument();
            selection.getRangeAt(0).insertNode(document.createTextNode(text));
            selection.collapseToEnd();
          }
        },
      }, value)}
      {error && (
        <span className="canvas-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
