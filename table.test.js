import test from 'node:test'
import assert from 'node:assert/strict'
import { pivotRecords } from './table.js'

test('table.js exporta la función pivotRecords', () => {
  assert.equal(typeof pivotRecords, 'function')
})

test('las columnas siguen el orden de los registros y contienen undefined en cada ausencia', () => {
  const table = pivotRecords([
    { id: 3, value: null },
    {},
    { id: 1, value: false, label: 'uno' },
    { id: 2, value: 0 }
  ])

  assert.deepEqual(table.id, [3, undefined, 1, 2])
  assert.deepEqual(table.value, [null, undefined, false, 0])
  assert.deepEqual(table.label, [undefined, undefined, 'uno', undefined])
})

test('solo las claves propias enumerables de tipo string aportan columnas y valores', () => {
  const first = Object.create({ inherited: 1, shared: 'heredado' })
  Object.defineProperty(first, 'hidden', { value: 2 })
  Object.defineProperty(first, 'visibleLater', { value: 'oculto' })
  first[Symbol('privado')] = 3
  const second = { shared: 'propio', visibleLater: 'visible' }

  const table = pivotRecords([first, second])

  assert.deepEqual(new Set(Reflect.ownKeys(table)), new Set(['shared', 'visibleLater']))
  assert.deepEqual(table.shared, [undefined, 'propio'])
  assert.deepEqual(table.visibleLater, [undefined, 'visible'])
})

test('admite nombres de columna que coinciden con propiedades de Object.prototype', () => {
  const table = pivotRecords([{}, { ['__proto__']: 'dato', constructor: 0 }])

  assert.ok(Object.hasOwn(table, '__proto__'))
  assert.ok(Object.hasOwn(table, 'constructor'))
  assert.deepEqual(table.__proto__, [undefined, 'dato'])
  assert.deepEqual(table.constructor, [undefined, 0])
})

test('conserva el arreglo de entrada y los registros originales', () => {
  const first = { id: 2, label: 'dos' }
  const second = { id: 1 }
  const records = [first, second]

  pivotRecords(records)

  assert.deepEqual(records, [{ id: 2, label: 'dos' }, { id: 1 }])
  assert.strictEqual(records[0], first)
  assert.strictEqual(records[1], second)
})

test('devuelve un objeto vacío para un arreglo vacío', () => {
  assert.deepEqual(pivotRecords([]), {})
})
