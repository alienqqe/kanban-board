/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')

const runDeletion = async (results, user = { id: 'owner' }) => {
  const calls = []
  const supabase = {
    from(table) {
      const operations = []
      calls.push({ table, operations })
      const result = results.shift()
      const query = {
        then(resolve, reject) { return Promise.resolve(result).then(resolve, reject) },
      }
      for (const method of ['select', 'eq', 'delete', 'maybeSingle']) {
        query[method] = (...args) => {
          operations.push([method, ...args])
          return query
        }
      }
      return query
    },
  }
  const context = {
    exports: {},
    require: () => supabase,
  }
  vm.runInNewContext(readFileSync(`${__dirname}/boardController.js`, 'utf8'), context)
  const res = {
    status(code) { this.code = code; return this },
    json(body) { this.body = body; return this },
  }
  await context.exports.deleteBoard({ user, params: { id: 'board-1' } }, res)
  return { calls, res }
}

test('requires authentication before accessing the database', async () => {
  const { calls, res } = await runDeletion([], null)
  assert.equal(res.code, 401)
  assert.equal(calls.length, 0)
})

test('does not delete tasks for a missing board or a board owned by someone else', async () => {
  const { calls, res } = await runDeletion([{ data: null }])
  assert.equal(res.code, 404)
  assert.equal(calls.length, 1)
  assert.ok(calls[0].operations.some((op) => op[0] === 'eq' && op[1] === 'user_id' && op[2] === 'owner'))
})

test('deletes only the selected board and its tasks after checking ownership', async () => {
  const { calls, res } = await runDeletion([
    { data: { id: 'board-1' } },
    { error: null },
    { data: { id: 'board-1' } },
  ])
  assert.equal(res.code, 200)
  assert.deepEqual(calls.map((call) => call.table), ['boards', 'tasks', 'boards'])
  assert.ok(calls[1].operations.some((op) => op[0] === 'eq' && op[1] === 'board_id' && op[2] === 'board-1'))
  assert.ok(calls[2].operations.some((op) => op[0] === 'eq' && op[1] === 'id' && op[2] === 'board-1'))
  assert.ok(calls[2].operations.some((op) => op[0] === 'eq' && op[1] === 'user_id' && op[2] === 'owner'))
})

test('leaves the board in place if its tasks cannot be deleted', async () => {
  const { calls, res } = await runDeletion([
    { data: { id: 'board-1' } },
    { error: { message: 'Task deletion failed' } },
  ])
  assert.equal(res.code, 400)
  assert.equal(res.body.error, 'Task deletion failed')
  assert.equal(calls.length, 2)
})

test('reports lookup and board deletion failures', async () => {
  for (const results of [
    [{ error: { message: 'Database error' } }],
    [{ data: { id: 'board-1' } }, {}, { error: { message: 'Database error' } }],
  ]) {
    const { res } = await runDeletion(results)
    assert.equal(res.code, 400)
    assert.equal(res.body.error, 'Database error')
  }
})
