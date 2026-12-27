import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describe } from './status.mjs'

const base = { route: 'primary', primary: true, backup: true, age: 8 }
const cases = [
  ['normal', {}, 'ready'],
  ['failover', { route: 'backup', primary: false }, 'backup'],
  ['backup selected while both are up', { route: 'backup' }, 'backup'],
  ['lost redundancy', { backup: false }, 'degraded'],
  ['missing backup', { backup: null }, 'degraded'],
  ['both down', { backup: false, primary: false }, 'down'],
  ['inconsistent route', { primary: false }, 'unknown'],
  ['no route', { route: '' }, 'unknown'],
  ['wrong input type', { primary: 'false' }, 'unknown'],
  ['threshold', { age: 90 }, 'ready'],
  ['expired', { age: 91 }, 'unknown'],
  ['future sample', { age: -2 }, 'unknown'],
  ['missing timestamp', { age: undefined }, 'unknown'],
  ['stale outage', { age: 200, backup: false, primary: false }, 'unknown'],
]
for (const [label, sample, state] of cases) {
  test(label, () => assert.equal(describe({ ...base, ...sample }).state, state))
}
test('custom freshness window', () => {
  assert.equal(describe(base, 5).state, 'unknown')
  assert.throws(() => describe(base, NaN), RangeError)
})
