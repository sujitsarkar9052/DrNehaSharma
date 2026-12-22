"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveTextAction } from "@/lib/portfolio/actions";

export interface EditableTagListProps {
  tags: readonly string[];
  editMode?: boolean;
  portfolioId?: string;
  textKey: string;
  addLabel?: string;
}

export function EditableTagList({
  tags,
  editMode,
  portfolioId,
  textKey,
  addLabel = "Add tag",
}: EditableTagListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [prevTags, setPrevTags] = useState(tags);
  const [items, setItems] = useState<string[]>(() => [...tags]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [addingDraft, setAddingDraft] = useState(false);
  const [draftValue, setDraftValue] = useState("");
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (tags !== prevTags) {
    setPrevTags(tags);
    setItems([...tags]);
  }

  useEffect(() => {
    if ((editingIndex !== null || addingDraft) && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingIndex, addingDraft]);

  if (!editMode || !portfolioId) {
    return (
      <div className="tag-list">
        {tags.map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
    );
  }

  const persist = (nextItems: string[], rollback: string[]) => {
    setError(null);
    setItems(nextItems);
    startTransition(async () => {
      try {
        const result = await saveTextAction({
          portfolioId,
          textKey,
          value: nextItems.join("\n"),
        });
        if (!result.ok) {
          setItems(rollback);
          setError(result.error ?? "Could not save tags.");
          return;
        }
        router.refresh();
      } catch {
        setItems(rollback);
        setError("Could not save tags. Check your connection.");
      }
    });
  };

  const handleStartEdit = (index: number) => {
    setAddingDraft(false);
    setError(null);
    setEditingIndex(index);
    setEditValue(items[index]);
  };

  const handleCommitEdit = (index: number) => {
    const rollback = [...items];
    setEditingIndex(null);
    const trimmed = editValue.trim();
    if (!trimmed) {
      const next = items.filter((_, i) => i !== index);
      persist(next, rollback);
      return;
    }
    if (index < items.length && trimmed !== items[index]) {
      const next = [...items];
      next[index] = trimmed;
      persist(next, rollback);
    }
  };

  const handleCommitDraft = () => {
    const trimmed = draftValue.trim();
    setAddingDraft(false);
    setDraftValue("");
    if (!trimmed) return;
    const rollback = [...items];
    persist([...items, trimmed], rollback);
  };

  const handleRemove = (index: number) => {
    const rollback = [...items];
    setEditingIndex(null);
    persist(
      items.filter((_, i) => i !== index),
      rollback
    );
  };

  return (
    <div>
      <div className="tag-list tag-list-editable" role="toolbar" aria-label="Editable tags">
        {items.map((item, index) => {
          const isEditing = editingIndex === index;
          return (
            <span
              className="tag tag-editable"
              key={`${item}-${index}`}
              onClick={() => !isEditing && handleStartEdit(index)}
            >
              {isEditing ? (
                <input
                  ref={inputRef}
                  className="tag-input"
                  size={Math.max(editValue.length + 1, 8)}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={() => handleCommitEdit(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCommitEdit(index);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setEditingIndex(null);
                    }
                  }}
                />
              ) : (
                <span className="tag-editable-text" title="Click to edit">
                  {item}
                </span>
              )}
              <button
                type="button"
                className="tag-delete-btn"
                title="Remove"
                aria-label={`Remove ${item}`}
                disabled={pending}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleRemove(index);
                }}
              >
                ✕
              </button>
            </span>
          );
        })}

        {addingDraft ? (
          <span className="tag tag-editable">
            <input
              ref={inputRef}
              className="tag-input"
              placeholder="Type label…"
              size={Math.max(draftValue.length + 1, 12)}
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              onBlur={handleCommitDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCommitDraft();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setAddingDraft(false);
                  setDraftValue("");
                }
              }}
            />
          </span>
        ) : (
          <button
            type="button"
            className="tag-add-btn"
            onClick={() => {
              setEditingIndex(null);
              setError(null);
              setDraftValue("");
              setAddingDraft(true);
            }}
            disabled={pending}
            title={addLabel}
          >
            ＋ <span>{addLabel}</span>
          </button>
        )}
      </div>
      {error && (
        <p className="tag-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
