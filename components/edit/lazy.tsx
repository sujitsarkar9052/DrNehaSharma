// Lazy editor bindings for shared page components.
//
// NOTE: plain dynamic() (no ssr:false — that is forbidden in Server
// Components). Code-splitting alone guarantees visitors never download the
// editor: the editor chunks are fetched only when a control actually renders,
// which happens exclusively in /edit mode (pages gate on `editable`).
import { createElement } from "react";
import type { CSSProperties, ElementType, JSX } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { safeImageSrc } from "@/lib/portfolio/validation";
import type {
  AddButton as AddButtonType,
  ItemControls as ItemControlsType,
} from "./controls";
import type { EditableImageProps, ImageTarget } from "./EditableImage";
import type { CanvasTarget, InlineEditorProps } from "./inline";

export type { CanvasTarget, ImageTarget };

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

const EditableImage = dynamic(() =>
  import("./EditableImage").then((m) => m.EditableImage)
) as unknown as (props: EditableImageProps) => JSX.Element | null;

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

/**
 * Canvas image: renders a plain Next.js <Image> for visitors (zero editor JS)
 * and swaps in EditableImage with direct upload/preview/reset in /edit mode.
 */
export function CanvasImage({
  editMode,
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
  buttonLabel,
  wrapClassName,
}: {
  editMode?: boolean;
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
}) {
  const safeSrc = safeImageSrc(src);
  const unoptimized = safeSrc.startsWith("/api/media/") || safeSrc.toLowerCase().endsWith(".svg");

  if (!editMode) {
    if (!safeSrc) {
      return (
        <div className="affiliation-logo-placeholder" role="img" aria-label={alt}>
          {placeholderText}
        </div>
      );
    }
    if (fill) {
      return (
        <Image
          className={className}
          src={safeSrc}
          alt={alt}
          fill
          preload={preload}
          sizes={sizes}
          unoptimized={unoptimized}
        />
      );
    }
    return (
      <Image
        className={className}
        src={safeSrc}
        alt={alt}
        width={width ?? 200}
        height={height ?? 80}
        unoptimized={unoptimized}
      />
    );
  }

  return (
    <EditableImage
      src={safeSrc}
      alt={alt}
      label={label}
      target={target}
      className={className}
      fill={fill}
      width={width}
      height={height}
      sizes={sizes}
      preload={preload}
      placeholderText={placeholderText}
      buttonLabel={buttonLabel}
      wrapClassName={wrapClassName}
    />
  );
}
