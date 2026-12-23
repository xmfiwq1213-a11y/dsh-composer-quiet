import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

let descriptor
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      descriptor = value
    },
  },
}
await import('../client.js')
delete globalThis.window

const LIST_RIGHT = [
  'prompt-enhance',
  'image-provider',
  'image-studio',
  'vision-router-mode-toggle',
]
const LIST_LEFT = ['dsh-design-studio-toggle', 'eac-design-world/modes']

function fakeContext() {
  const registrations = []
  let nextInject = 0
  return {
    registrations,
    injects: [],
    slots: {
      inject(name, callback) {
        this.injects?.push(name)
        // The callback runs once the slot service makes this slot available.
        callback?.()
      },
      register(options, component) {
        registrations.push({ options, component })
        return { dispose() {} }
      },
    },
    effect(fn) {
      return fn()
    },
  }
}

function applyPlugin() {
  const ctx = fakeContext()
  ctx.slots.injects = ctx.injects
  const plugin = descriptor.factory()
  plugin.apply(ctx)
  return { ctx, plugin }
}

test('registers a client plugin whose loader id matches the package', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(descriptor.id, pkg.name)
  const plugin = descriptor.factory()
  assert.deepEqual(plugin.inject, ['slots'])
  assert.equal(typeof plugin.apply, 'function')
})

test('right-side controls are shadowed with the same ids and a lower priority', () => {
  const { ctx } = applyPlugin()
  const actual = ctx.registrations
    .filter(({ options }) => options.name === 'conversation.input.right')
    .map(({ options }) => [options.id, options.priority])
  assert.deepEqual(actual, LIST_RIGHT.map(id => [id, -100]))
})

test('left-side controls are shadowed with the same ids and a lower priority', () => {
  const { ctx } = applyPlugin()
  const actual = ctx.registrations
    .filter(({ options }) => options.name === 'conversation.input.left')
    .map(({ options }) => [options.id, options.priority])
  assert.deepEqual(actual, LIST_LEFT.map(id => [id, -100]))
})

test('the single activity cell gets one own-id null renderer', () => {
  const { ctx } = applyPlugin()
  const actual = ctx.registrations
    .filter(({ options }) => options.name === 'conversation.input.activity')
    .map(({ options }) => [options.id, options.priority])
  assert.deepEqual(actual, [['composer-quiet:activity', -100]])
})

test('every renderer returns null and registrations are unique', () => {
  const { ctx } = applyPlugin()
  assert.equal(ctx.registrations.length, 7)
  const keys = new Set()
  for (const { options, component } of ctx.registrations) {
    assert.equal(component(), null)
    const key = `${options.name}\u0000${options.id}`
    assert.equal(keys.has(key), false, key)
    keys.add(key)
  }
})

test('nothing outside the three input slots is registered', () => {
  const { ctx } = applyPlugin()
  const slots = [...new Set(ctx.injects)].sort()
  assert.deepEqual(slots, [
    'conversation.input.activity',
    'conversation.input.left',
    'conversation.input.right',
  ])
  assert.equal(ctx.registrations.every(({ options }) => ctx.injects.includes(options.name)), true)
})

test('manifest is a standalone DSH bundle with no duplicated runtime dependencies', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.name, 'dsh-composer-quiet')
  assert.equal(pkg.private, undefined)
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dsh.client.immediately, true)
  assert.deepEqual(pkg.dsh.client.inject, ['@deepseek-ai/dsh-client-ui-conversation'])
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.4')
  const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
  assert.match(patch, /id: composer-quiet/)
  assert.match(patch, /name: 'dsh-composer-quiet'/)
})

test('localized metadata is complete, README is the fallback, and runtime files exist', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  for (const locale of ['zh', 'en']) {
    const meta = JSON.parse(await readFile(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8')).meta
    assert.equal(typeof meta.title, 'string')
    assert.ok(meta.title.length > 0)
    assert.equal(typeof meta.description, 'string')
    assert.ok(meta.description.length > 40)
    assert.equal(meta.detail, undefined, 'text-only pages use README fallback, not a one-image detail doc')
  }
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg',
    'locale/zh.json', 'locale/en.json', 'README.md', 'README.en.md', 'LICENSE']) {
    const listed = pkg.files.some(entry => entry === file
      || (entry === 'locale/*.json' && file.startsWith('locale/')))
    // npm always packs README, README.*, LICENSE and package.json.
    const alwaysPacked = ['README.md', 'README.en.md', 'LICENSE', 'package.json'].includes(file)
    assert.ok(listed || alwaysPacked, file)
    await readFile(new URL(`../${file}`, import.meta.url), 'utf8')
  }
})
