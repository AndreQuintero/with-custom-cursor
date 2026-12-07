// @vitest-environment jsdom
import { render, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { WithCustomCursor } from '../src'

afterEach(cleanup)

const Card = ({ title, ...rest }: { title: string }) => <p data-rest={Object.keys(rest).join()}>{title}</p>
const Cursor = ({ label, ...rest }: { label: string }) => (
  <div data-testid="cursor" data-rest={Object.keys(rest).join()}>{label}</div>
)
const CardWithCursor = WithCustomCursor(Card, Cursor)

const setup = () => {
  const utils = render(<CardWithCursor title="card" cursorProps={{ label: 'see more' }} />)
  const cursor = utils.getByTestId('cursor')
  // jsdom has no layout, so give the cursor a size
  Object.defineProperties(cursor, { clientWidth: { value: 20 }, clientHeight: { value: 10 } })
  return { cursor, box: cursor.parentElement!, card: utils.getByText('card') }
}

test('centres the cursor on the pointer in viewport coordinates, moving its own box', () => {
  const { cursor, box, card } = setup()

  fireEvent.pointerMove(card, { pointerType: 'mouse', clientX: 100, clientY: 50 })

  expect(box.style.transform).toBe('translate3d(90px, 45px, 0px)')
  expect(box.style.position).toBe('fixed')
  expect(cursor.style.transform).toBe('') // the user's element is left alone for their animations
})

test('shows the cursor only while a mouse is over the component', () => {
  const { box, card } = setup()
  expect(box.style.opacity).toBe('0')

  // entering without a move (e.g. the page scrolled under a still mouse) must still place the cursor
  fireEvent.pointerOver(card, { pointerType: 'mouse', clientX: 40, clientY: 30 })
  expect(box.style.opacity).toBe('1')
  expect(box.style.transform).toBe('translate3d(30px, 25px, 0px)')

  fireEvent.pointerOut(card, { pointerType: 'mouse', relatedTarget: document.body })
  expect(box.style.opacity).toBe('0')
})

test('ignores touch, so a tap does not leave the cursor on screen', () => {
  const { box, card } = setup()
  fireEvent.pointerOver(card, { pointerType: 'touch', clientX: 40, clientY: 30 })
  fireEvent.pointerMove(card, { pointerType: 'touch', clientX: 40, clientY: 30 })
  expect(box.style.opacity).toBe('0')
  expect(box.style.transform).toBe('')
})

test('gives each component only its own props', () => {
  const { cursor, card } = setup()
  expect(card.dataset.rest).toBe('')
  expect(cursor.dataset.rest).toBe('')
  expect(cursor.textContent).toBe('see more')
})

test('hides the cursor from screen readers and adds no layout box around the component', () => {
  const { box, card } = setup()
  expect(box.getAttribute('aria-hidden')).toBe('true')
  expect(card.parentElement!.style.display).toBe('contents')
})

test('names the component after the wrapped one in React DevTools', () => {
  expect(CardWithCursor.displayName).toBe('WithCustomCursor(Card)')
})
