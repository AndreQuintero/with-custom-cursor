# with-custom-cursor

A Higher-Order Component (HOC) library for React that enables you to easily add a custom cursor to any component.

![with-custom-cursor logo](with-custom-cursor.webp)

## Features
- Wrap any component with a custom cursor that follows mouse movement.
- Fully typed with TypeScript.
- Easy integration and customization.

## Installation

```bash
npm install with-custom-cursor
# or
yarn add with-custom-cursor
```

## Usage

### 1. Create Your Custom Cursor Component

```tsx
type CursorProps = {
    label: string
}
export const Cursor = ({ label }: CursorProps) => {
    return (
        <div className="cursor">
            <label>{label}</label>
        </div>
    )
}
```
### 2. Styling

```css
.cursor {
    width: 16rem;
    height: 16rem;
    background-color: #fff;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    display: flex;
}

.cursor label {
  color: #252525;    
  font-size: 1.8rem;
  font-weight: 400;
}

```

### 3. Wrap Your Component

```tsx
import { WithCustomCursor } from "with-custom-cursor"
import { Cursor } from "./cursor"

type CardProps = {
    title: string
    description: string
}

const Card = ({ title, description }: CardProps) => {
    return (
        <div className="card">
            <h1>{title}</h1>
            <p>{description}</p>
        </div>
    )
}

export const CardWithCursor = WithCustomCursor(Card, Cursor)
```

### 4. Use It

`CardWithCursor` takes `Card`'s props as usual, and the cursor's props in `cursorProps`. Both can come from your data:

```tsx
import { CardWithCursor } from "./card-with-cursor"

type Project = {
    id: number
    name: string
    summary: string
}

export const ProjectList = ({ projects }: { projects: Project[] }) => {
    return (
        <section className="projects">
            {projects.map((project) => (
                <CardWithCursor
                    key={project.id}
                    title={project.name}
                    description={project.summary}
                    cursorProps={{ label: `Open ${project.name}` }}
                />
            ))}
        </section>
    )
}
```

The library positions the cursor, keeps it above the page, hides it from screen readers, and only shows it for a mouse (not for touch or pen).

### Good to know

- **The pointer sits at the centre of your cursor's root element.** Size the root to the shape you want under the pointer. Give extras such as a label `position: absolute` so they don't move that centre.
- **Call `WithCustomCursor` once, outside your components**, as in step 3. Calling it inside a component creates a new component on every render, so React remounts it and the cursor flickers.

## API

### `WithCustomCursor(WrappedComponent, CursorComponent)`
- `WrappedComponent`: The component you want to enhance with a custom cursor.
- `CursorComponent`: Any component; it is the cursor.

Returns a new component that takes `WrappedComponent`'s props plus `cursorProps`, the props for `CursorComponent` (optional when the cursor has no required props).

Works with React 18 and 19.

## Upgrading from 1.x

- The cursor component no longer takes a `ref`. Remove it.
- Pass the cursor's props in `cursorProps` instead of next to the wrapped component's props.
- Remove `position: absolute`, `pointer-events: none` and `z-index` from your cursor's CSS; the library handles them.

**Before (1.x)**

```tsx
import { type RefObject } from "react"

type CursorProps = {
    ref: RefObject<HTMLDivElement>
    label: string
}

export const Cursor = ({ ref, label }: CursorProps) => {
    return (
        <div className="cursor" ref={ref}>
            <label>{label}</label>
        </div>
    )
}

export const CardWithCursor = WithCustomCursor(Card, Cursor)

<CardWithCursor title="Project" description="A short summary" label="see more" />
```

```css
.cursor {
    /* ... */
    position: absolute;
    pointer-events: none;
    z-index: 9;
}
```

**After (2.x)**

```tsx
type CursorProps = {
    label: string
}

export const Cursor = ({ label }: CursorProps) => {
    return (
        <div className="cursor">
            <label>{label}</label>
        </div>
    )
}

export const CardWithCursor = WithCustomCursor(Card, Cursor)

<CardWithCursor title="Project" description="A short summary" cursorProps={{ label: "see more" }} />
```

```css
.cursor {
    /* ... */
}
```

## Example

<img src="cursor-min.gif" alt="Custom Cursor Example" style="width:50%;max-width:320px;min-width:160px;" />

## Adding Animations

Your cursor component can use any animation library or CSS animation directly; the library moves its own wrapper, so your transforms never conflict with it. An example with `framer-motion`:

```tsx
import { motion } from "framer-motion"

type CursorProps = {
    label: string
    color?: string
}

export const Cursor = ({ label, color = "white" }: CursorProps) => {
    return (
        <motion.div
            className="cursor"
            style={{ backgroundColor: color }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
            <label>{label}</label>
        </motion.div>
    )
}
```

## Contributing
Contributions are welcome! Please open an issue or submit a pull request.

A special thanks to my friend Gabriel Chelles!

## License

MIT © Andre Quintero dos Santos
