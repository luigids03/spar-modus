import { expect, test } from 'claude-code/testing'
import { einstufen } from './register'

test('einstufen trennt Kleinkram von Arbeit', () => {
  expect(einstufen('Wie spät ist es in Tokio?')).toBe('klein')
  expect(einstufen('Was heißt "Kontingent" auf Englisch?')).toBe('klein')
  expect(einstufen('Bau mir eine Website mit Login')).toBe('gross')
  expect(einstufen('Fix den Fehler in main.py')).toBe('gross')
  expect(einstufen('kurz\n```js\nx()\n```')).toBe('gross')
  expect(einstufen('a'.repeat(300))).toBe('gross')
})
