// @vitest-environment jsdom
import { type RefObject } from 'react'
import { render, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { WithCustomCursor } from '../src'

afterEach(cleanup)

const Card = ({ title }: { title: string }) => <p>{title}</p>
const Cursor = ({ ref, label }: { ref: RefObject<HTMLDivElement>; label: string }) => (
  <div ref={ref} data-testid="cursor">{label}</div>
)
const CardWithCursor = WithCustomCursor(Card, Cursor)

test('centres the cursor on the pointer in viewport coordinates', () => {
  const { getByTestId, getByText } = render(<CardWithCursor title="card" label="see more" />)
  const cursor = getByTestId('cursor')
  // jsdom has no layout, so give the cursor a size
  Object.defineProperties(cursor, { clientWidth: { value: 20 }, clientHeight: { value: 10 } })

  fireEvent.mouseMove(getByText('card'), { clientX: 100, clientY: 50 })

  expect(cursor.style.transform).toBe('translate3d(90px, 45px, 0px)')
  expect(cursor.parentElement!.style.position).toBe('fixed')
})

test('shows the cursor only while the mouse is over the component', () => {
  const { getByTestId, getByText } = render(<CardWithCursor title="card" label="see more" />)
  const cursor = getByTestId('cursor')
  const box = cursor.parentElement!
  expect(box.style.opacity).toBe('0')

  // entering without a move (e.g. the page scrolled under a still mouse) must still place the cursor
  fireEvent.mouseOver(getByText('card'), { clientX: 40, clientY: 30 })
  expect(box.style.opacity).toBe('1')
  expect(cursor.style.transform).toBe('translate3d(40px, 30px, 0px)')

  fireEvent.mouseOut(getByText('card'), { relatedTarget: document.body })
  expect(box.style.opacity).toBe('0')
})
