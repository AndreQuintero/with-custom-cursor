import { useRef, useState, type ComponentType, type PointerEvent } from "react"

// `cursorProps` is optional only when all of the cursor component's props are optional
type CursorPropsOf<C> = Partial<C> extends C ? { cursorProps?: C } : { cursorProps: C }

/**
 * Wraps a component so that, while a mouse is over it, the system pointer is hidden
 * and `CursorComponent` follows the mouse instead.
 *
 * - Call it once, outside your components (at module level), not inside a render.
 * - The returned component takes `WrappedComponent`'s props plus `cursorProps`,
 *   the props for `CursorComponent`.
 * - The pointer sits at the centre of the cursor's root element. Give extras such as
 *   a label `position: absolute` so they don't move that centre.
 * - The cursor shows only for a mouse (not touch or pen) and is hidden from screen readers.
 *   Cursor components need no `ref` and may animate their own `transform`.
 *
 * @example
 * const Cursor = ({ label }: { label: string }) => <div className="cursor">{label}</div>
 * const Card = ({ title }: { title: string }) => <article>{title}</article>
 *
 * export const CardWithCursor = WithCustomCursor(Card, Cursor)
 *
 * <CardWithCursor title="Project" cursorProps={{ label: "Open" }} />
 */
export const WithCustomCursor = <P extends object, C extends object = object>(
  WrappedComponent: ComponentType<P>,
  CursorComponent: ComponentType<C>
) => {
  function CustomCursor({ cursorProps, ...props }: P & CursorPropsOf<C>) {
    const cursor = useRef<HTMLDivElement>(null)
    const [isCursorVisible, setIsCursorVisible] = useState(false)

    const move = (e: PointerEvent) => {
      const el = cursor.current
      if (el) {
        // Measure the user's element: an absolutely positioned one gives our box no size
        const size = el.firstElementChild ?? el
        // Centre the cursor on the pointer; the box is fixed at the viewport's top-left
        el.style.transform = `translate3d(${e.clientX - size.clientWidth / 2}px, ${e.clientY - size.clientHeight / 2}px, 0)`
      }
    }

    return (
      // display: contents adds no layout box, so the wrapped component keeps its place in flex/grid parents
      <div style={{ display: 'contents', cursor: 'none' }}
        // Touch and pen have no hovering pointer to replace: a tap would leave the cursor stuck on screen
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') { move(e); setIsCursorVisible(true) } }}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') move(e) }}
        onPointerLeave={() => setIsCursorVisible(false)}
      >
        {/* shortcut: an ancestor with a CSS transform/filter turns `fixed` into `absolute` and offsets the cursor; portal to document.body if users hit that */}
        {/* fixed always creates a stacking context, so the user's own z-index can't lift the cursor: keep it on top here */}
        <div ref={cursor} aria-hidden="true"
          style={{ position: 'fixed', top: 0, left: 0, zIndex: 2147483647, pointerEvents: 'none', opacity: isCursorVisible ? 1 : 0 }}
        >
          <CursorComponent {...(cursorProps as C)} />
        </div>
        <WrappedComponent {...(props as P)} />
      </div>
    )
  }
  CustomCursor.displayName = `WithCustomCursor(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`
  return CustomCursor
}
