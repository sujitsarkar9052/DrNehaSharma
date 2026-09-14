// Lazy editor bindings for shared page components.
//
// NOTE: plain dynamic() (no ssr:false — that is forbidden in Server
// Components). Code-splitting alone guarantees visitors never download the
// editor: the editor chunks are fetched only when a control actually renders,
// which happens exclusively in /edit mode (pages gate on `editable`).
import { createElement } from "react";
import type { CSSProperties, ElementType, JSX } from "react";
import dynamic from "next/dynamic";
import type {
  AddButton as AddButtonType,
  ItemControls as ItemControlsType,
} from "./controls";
import type { CanvasTarget, InlineEditorProps } from "./inline";

export type { CanvasTarget };

export const ItemControls = dynamic(
  () => import("./controls").then((m) => m.ItemControls)
) as unknown as typeof ItemControlsType;

export const AddButton = dynamic(
  () => import("./controls").then((m) => m.AddButton)
) as unknown as typeof AddButtonType;

export const EditableTagList = dynamic(
  () => import("./EditableTagList").then((m) => m.EditableTagList)
) as unknown as (props: import("./EditableTagList").EditableTagListProps) => JSX.Element | null;

const InlineEditor = dynamic(() => import("./inline").then((m) => m.InlineEditor)) as unknown as (
  props: InlineEditorProps
) => JSX.Element | null;

/**
 * Canvas text: renders IDENTICAL markup to the static version for visitors,
 * and swaps in the direct inline editor in edit mode. One call site replaces
 * `{value}` wrapped in its element — no editor code reaches the public bundle.
 */
export function CanvasText({
  editMode,
  as = "span",
  className,
  style,
  value,
  multiline = false,
  label,
  placeholder,
  target,
}: {
  editMode?: boolean;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  value: string;
  multiline?: boolean;
  label?: string;
  placeholder?: string;
  target: CanvasTarget;
}) {
  if (!editMode) return createElement(as, { className, style }, value);
  return (
    <InlineEditor
      as={as}
      className={className}
      style={style}
      value={value}
      multiline={multiline}
      label={label}
      placeholder={placeholder}
      target={target}
    />
  );
}
