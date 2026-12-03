const assert = require('node:assert/strict')
const { execFile } = require('node:child_process')
const { createServer } = require('node:http')
const { once } = require('node:events')
const { join } = require('node:path')
const { test } = require('node:test')
const { promisify } = require('node:util')

test('CLI sends complete header values, including padding and empty values', async t => {
  let received
  const server = createServer((req, res) => {
    received = req.headers
    res.end('<article><p>A local test article.</p></article>')
  })
  server.listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  await promisify(execFile)(process.execPath, [
    join(__dirname, '..', 'dist', 'cli.js'), 'http://127.0.0.1:' + server.address().port,
    '--header', 'X-Example=a=b==', 'X-Empty=', 'X-Plain=hello'
  ])
  assert.equal(received['x-example'], 'a=b==')
  assert.equal(received['x-empty'], '')
  assert.equal(received['x-plain'], 'hello')
})
