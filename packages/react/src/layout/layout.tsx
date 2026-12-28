"use client";
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  classes,
  UiButton,
  useUiThemeAttributes,
} from "../primitives/primitives.js";

export type LayoutPattern =
  | "sidebar"
  | "topbar"
  | "master-detail"
  | "workbench"
  | "editorial"
  | "bento"
  | "settings"
  | "split"
  | "focused"
  | "conversation"
  | "board"
  | "command-center"
  | "showcase"
  | "studio";

export interface UiLayoutProps {
  pattern?: LayoutPattern;
  label?: string;
  header?: ReactNode;
  navigation?: ReactNode;
  aside?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function UiLayout({
  pattern = "sidebar",
  label = "应用布局",
  header,
  navigation,
  aside,
  footer,
  children,
  className,
  style,
}: UiLayoutProps) {
  const themeAttrs = useUiThemeAttributes();
  return (
    <div className={classes("ui-layout-frame", className)} style={style}>
      <section
        className="ui-layout"
        data-layout={pattern}
        data-ui-design={themeAttrs["data-ui-design"]}
        data-ui-mode={themeAttrs["data-ui-mode"]}
        data-ui-palette={themeAttrs["data-ui-palette"]}
        data-navigation={navigation ? "true" : "false"}
        aria-label={label}
      >
        <header className="ui-layout-header">{header}</header>
        {navigation ? (
          <nav className="ui-layout-navigation" aria-label={`${label}导航`}>
            {navigation}
          </nav>
        ) : null}
        <div
          className="ui-layout-content"
          tabIndex={pattern === "conversation" ? 0 : undefined}
          aria-label={pattern === "conversation" ? `${label}内容` : undefined}
        >
          {children}
        </div>
        {aside ? <aside className="ui-layout-aside">{aside}</aside> : null}
        {footer ? <footer className="ui-layout-footer">{footer}</footer> : null}
      </section>
    </div>
  );
}

export interface UiResizableHandle {
  reset: () => void;
}

export interface UiResizableProps {
  label: string;
  defaultSize?: number;
  minSize?: number;
  direction?: "horizontal" | "vertical";
  first?: ReactNode;
  second?: ReactNode;
  onResize?: (sizes: [number, number]) => void;
  className?: string;
  style?: CSSProperties;
}

export const UiResizable = forwardRef<UiResizableHandle, UiResizableProps>(
  function UiResizable(
    {
      label,
      defaultSize = 40,
      minSize = 20,
      direction = "horizontal",
      first,
      second,
      onResize,
      className,
      style,
    },
    ref,
  ) {
    const minimum = Math.max(5, Math.min(45, minSize));
    const maximum = 100 - minimum;
    const initial = Math.max(minimum, Math.min(maximum, defaultSize));
    const [size, setSize] = useState<number>(initial);
    const [dragging, setDragging] = useState(false);
    const groupRef = useRef<HTMLDivElement | null>(null);
    const onResizeRef = useRef(onResize);
    onResizeRef.current = onResize;

    const commitSize = useCallback(
      (nextRaw: number) => {
        const clamped = Math.round(Math.max(minimum, Math.min(maximum, nextRaw)) * 10) / 10;
        setSize(clamped);
        onResizeRef.current?.([clamped, Math.round((100 - clamped) * 10) / 10]);
      },
      [minimum, maximum],
    );

    const reset = useCallback(() => {
      commitSize(initial);
    }, [commitSize, initial]);

    useImperativeHandle(ref, () => ({ reset }), [reset]);

    const updateFromClientPos = (clientX: number, clientY: number) => {
      const group = groupRef.current;
      if (!group) return;
      const rect = group.getBoundingClientRect();
      if (direction === "vertical") {
        if (rect.height <= 0) return;
        commitSize(((clientY - rect.top) / rect.height) * 100);
      } else {
        if (rect.width <= 0) return;
        commitSize(((clientX - rect.left) / rect.width) * 100);
      }
    };

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setDragging(true);
      updateFromClientPos(event.clientX, event.clientY);
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      updateFromClientPos(event.clientX, event.clientY);
    };

    const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      }
      setDragging(false);
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const decKey = direction === "vertical" ? "ArrowUp" : "ArrowLeft";
      const incKey = direction === "vertical" ? "ArrowDown" : "ArrowRight";
      if (event.key === decKey) {
        event.preventDefault();
        commitSize(size - 5);
      } else if (event.key === incKey) {
        event.preventDefault();
        commitSize(size + 5);
      } else if (event.key === "Home") {
        event.preventDefault();
        commitSize(minimum);
      } else if (event.key === "End") {
        event.preventDefault();
        commitSize(maximum);
      } else if (event.key === "Enter") {
        event.preventDefault();
        reset();
      }
    };

    const isVertical = direction === "vertical";

    return (
      <div className={classes("ui-resizable", className)} style={style}>
        <div className="ui-resizable-heading">
          <span>{label}</span>
          <UiButton type="button" size="sm" variant="ghost" onClick={reset}>
            重置分栏
          </UiButton>
        </div>
        <div
          ref={groupRef}
          className="ui-split-group"
          data-orientation={direction}
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
          }}
        >
          <div
            className="ui-split-panel"
            style={{
              flexBasis: `${size}%`,
              flexGrow: 0,
              flexShrink: 0,
              minWidth: 0,
              minHeight: 0,
            }}
          >
            {first}
          </div>
          <div
            role="separator"
            tabIndex={0}
            aria-label={`调整${label}`}
            aria-orientation={isVertical ? "horizontal" : "vertical"}
            aria-valuemin={minimum}
            aria-valuemax={maximum}
            aria-valuenow={Math.round(size)}
            data-state={dragging ? "drag" : undefined}
            className="ui-resize-handle"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onDoubleClick={reset}
            onKeyDown={handleKeyDown}
          >
            <span />
          </div>
          <div
            className="ui-split-panel"
            style={{
              flex: "1 1 0%",
              minWidth: 0,
              minHeight: 0,
            }}
          >
            {second}
          </div>
        </div>
      </div>
    );
  },
);
