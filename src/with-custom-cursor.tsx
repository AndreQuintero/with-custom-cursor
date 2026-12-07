import { useRef, useState, type ComponentType, type MouseEvent, type RefObject } from "react"

// Helper type to create better error messages
type RequireRef<T extends HTMLElement> = {
  /**
   * The cursor component must accept a 'ref' prop of type RefObject<HTMLElement>.
   * This ref is automatically provided by WithCustomCursor - you don't need to pass it manually.
   * 
   * Example:
   * const Cursor = ({ label, ref }: { label: string; ref: RefObject<HTMLDivElement> }) => (
   *   <div ref={ref}>{label}</div>
   * )
   */
  ref: RefObject<T>
}

export const WithCustomCursor = <
  P extends object,
  T extends HTMLElement = HTMLElement,
  CursorProps extends RequireRef<T> = RequireRef<T>
>(
  WrappedComponent: ComponentType<P>,
  CursorComponent: ComponentType<CursorProps>
  ) => {
     // Exclude 'ref' from CursorProps since the library handles it internally
    type PublicCursorProps = Omit<CursorProps, 'ref'>

    return function CustomCursor(props: P & PublicCursorProps) {
      const cursor = useRef<T>(null)
      const [ isCursorVisible, setIsCursorvisible ] = useState(false)

      const mouseMove = (e: MouseEvent<HTMLDivElement>) => {
        const el = cursor.current
        if (el) {
          // Centre the cursor on the pointer; the container is fixed at the viewport's top-left
          el.style.transform = `translate3d(${e.clientX - el.clientWidth / 2}px, ${e.clientY - el.clientHeight / 2}px, 0)`
        }
      }

      // Create cursor props object with ref ommited to the parent component, 
      // only the cursor props and wrapped props can be passed ahead
      const cursorPropsWithRef = {
        ref: cursor,
        ...(props as PublicCursorProps),
      } as CursorProps
  

      return (
        <div style={{ display: 'contents' }}
          onMouseEnter={(e) => { mouseMove(e); setIsCursorvisible(true) }}
          onMouseLeave={() => setIsCursorvisible(false)}
        >
            {/* shortcut: an ancestor with a CSS transform/filter turns `fixed` into `absolute` and offsets the cursor; portal to document.body if users hit that */}
            {/* fixed always creates a stacking context, so the user's own z-index can't lift the cursor: keep it on top here */}
            <div style={{ position: 'fixed', top: 0, left: 0, zIndex: 2147483647, pointerEvents: 'none', opacity: isCursorVisible ? 1 : 0 }}>
              <CursorComponent {...cursorPropsWithRef} />
            </div>
            <div onMouseMove={mouseMove} style={{ cursor: 'none' }}>
              <WrappedComponent {...(props as P)} />
            </div> 
        </div>
      )
    }
  }