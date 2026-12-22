"use client";

// Small edit affordances rendered next to records ONLY in /edit mode.
// This module (and RecordModal) ships exclusively to the editor — public
// pages import it through next/dynamic with ssr:false and render it only
// when `editable` is true, so visitors download zero editor JavaScript.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteBlockAction,
  deletePublicationAction,
  moveBlockAction,
  movePublicationAction,
  setBlockVisibilityAction,
  setPublicationVisibilityAction,
} from "@/lib/portfolio/actions";
import { RecordModal } from "./RecordModal";

type Values = Record<string, string | number | boolean | string[]>;

interface ItemControlsProps {
  portfolioId: string;
  kind: "block" | "publication";
  section?: string;
  recordId: string;
  isVisible: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  initialValues: Values;
  modalTitle: string;
}

export function ItemControls({
  portfolioId,
  kind,
  section,
  recordId,
  isVisible,
  isFirst,
  isLast,
  initialValues,
  modalTitle,
}: ItemControlsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    startTransition(() => router.refresh());
  };

  const run = (work: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const result = await work();
      if (!result.ok) setError(result.error ?? "Something went wrong.");
      else {
        setConfirmingDelete(false);
        router.refresh();
      }
    });
  };

  const toggleVisibility = () =>
    run(() =>
      kind === "block"
        ? setBlockVisibilityAction(recordId, !isVisible)
        : setPublicationVisibilityAction(recordId, !isVisible)
    );
  const move = (direction: "up" | "down") =>
    run(() =>
      kind === "block"
        ? moveBlockAction(recordId, direction)
        : movePublicationAction(recordId, direction)
    );
  const remove = () =>
    run(() =>
      kind === "block" ? deleteBlockAction(recordId) : deletePublicationAction(recordId)
    );

  return (
    <>
      <span
        className="item-controls"
        role="toolbar"
        aria-label={`Edit ${modalTitle}`}
        // Controls often sit inside linked cards — never let clicks bubble out.
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <button type="button" className="ic-btn" disabled={pending} onClick={() => setEditing(true)} title="Edit">
          ✎ <span>Edit</span>
        </button>
        <button type="button" className="ic-btn" disabled={pending} onClick={toggleVisibility} title={isVisible ? "Hide from public site" : "Show on public site"}>
          {isVisible ? "◉" : "◎"} <span>{isVisible ? "Hide" : "Show"}</span>
        </button>
        <button type="button" className="ic-btn" disabled={pending || isFirst} onClick={() => move("up")} title="Move up">
          ↑
        </button>
        <button type="button" className="ic-btn" disabled={pending || isLast} onClick={() => move("down")} title="Move down">
          ↓
        </button>
        {confirmingDelete ? (
          <>
            <button type="button" className="ic-btn ic-danger" disabled={pending} onClick={remove} title="Confirm delete">
              Sure?
            </button>
            <button type="button" className="ic-btn" disabled={pending} onClick={() => setConfirmingDelete(false)} title="Cancel">
              ✕
            </button>
          </>
        ) : (
          <button type="button" className="ic-btn ic-danger" disabled={pending} onClick={() => setConfirmingDelete(true)} title="Delete">
            🗑 <span>Delete</span>
          </button>
        )}
      </span>
      {error && <span className="ic-error" role="alert">{error}</span>}
      {editing && (
        <RecordModal
          portfolioId={portfolioId}
          kind={kind}
          section={section}
          recordId={recordId}
          title={modalTitle}
          initialValues={initialValues}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            refresh();
          }}
        />
      )}
    </>
  );
}

export function AddButton({
  portfolioId,
  kind,
  section,
  label,
  preset,
}: {
  portfolioId: string;
  kind: "block" | "publication";
  section?: string;
  label: string;
  preset?: Values;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button type="button" className="pill-outline edit-add-btn" onClick={() => setOpen(true)}>
        + Add {label}
      </button>
      {open && (
        <RecordModal
          portfolioId={portfolioId}
          kind={kind}
          section={section}
          recordId={null}
          title={`Add ${label}`}
          initialValues={preset ?? {}}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}

export function ProfileEditButton({
  portfolioId,
  profile,
}: {
  portfolioId: string;
  profile: Record<string, unknown>;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button type="button" className="pill" onClick={() => setOpen(true)}>
        Edit profile
      </button>
      {open && (
        <RecordModal
          portfolioId={portfolioId}
          kind="profile"
          recordId={typeof profile.id === "string" ? profile.id : "profile"}
          title="Edit profile"
          initialValues={profile}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
