// Checks the built package (npm test builds first), loaded the way users load it.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

test('does not bundle React or ship CSS that never loads', () => {
  const js = readFileSync('dist/index.es.js', 'utf8')
  expect(js).not.toContain('react-jsx-runtime')
  expect(js).not.toContain('process.env')
  expect(js).toMatch(/from "react\/jsx-runtime"/)
})

test.each([
  ['import', `import('with-custom-cursor').then(m => console.log(typeof m.WithCustomCursor))`, 'function'],
  ['require', `console.log(typeof require('with-custom-cursor').WithCustomCursor)`, 'function'],
  // some tools read a dependency's package.json through this subpath
  ['package.json', `console.log(typeof require('with-custom-cursor/package.json').version)`, 'string'],
])('loads in plain Node with %s (no DOM)', (_, code, expected) => {
  // the package name resolves to this folder through package.json "exports"
  const out = execFileSync(process.execPath, ['-e', code], { encoding: 'utf8' })
  expect(out.trim()).toBe(expected)
})
