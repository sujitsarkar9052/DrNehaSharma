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
  addLabel = "Add card",
}: EditableTagListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [prevTags, setPrevTags] = useState(tags);
  const [items, setItems] = useState<string[]>(() => [...tags]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (tags !== prevTags) {
    setPrevTags(tags);
    setItems([...tags]);
  }

  useEffect(() => {
    if (editingIndex !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingIndex]);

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

  const persist = (nextItems: string[]) => {
    setItems(nextItems);
    startTransition(async () => {
      const result = await saveTextAction({
        portfolioId,
        textKey,
        value: nextItems.join("\n"),
      });
      if (result.ok) {
        router.refresh();
      }
    });
  };

  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue(items[index]);
  };

  const handleCommitEdit = (index: number) => {
    setEditingIndex(null);
    const trimmed = editValue.trim();
    if (!trimmed) {
      handleRemove(index);
      return;
    }
    if (index < items.length && trimmed !== items[index]) {
      const next = [...items];
      next[index] = trimmed;
      persist(next);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommitEdit(index);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditingIndex(null);
    }
  };

  const handleRemove = (index: number) => {
    setEditingIndex(null);
    const next = items.filter((_, i) => i !== index);
    persist(next);
  };

  const handleAdd = () => {
    const next = [...items, "New designation"];
    persist(next);
    setEditingIndex(next.length - 1);
    setEditValue("New designation");
  };

  return (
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
                size={Math.max(editValue.length + 1, 6)}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => handleCommitEdit(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              />
            ) : (
              <span className="tag-editable-text" title="Click to edit">
                {item}
              </span>
            )}
            <button
              type="button"
              className="tag-delete-btn"
              title="Remove card"
              aria-label={`Remove ${item}`}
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
      <button
        type="button"
        className="tag-add-btn"
        onClick={handleAdd}
        disabled={pending}
        title="Add new card"
      >
        ＋ <span>{addLabel}</span>
      </button>
    </div>
  );
}
