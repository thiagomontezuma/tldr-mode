import { expect, test } from 'claude-code/testing'

const ROW = {
  plugin: 'tldr-mode',
  component: 'AbovePrompt',
  surface: 'terminal',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false },
} as const
const SHOWN = { options: { showStatus: true } }
const START = { cwd: '/', surface: 'terminal', isInteractive: true } as const

const flagScriptPrints = (stdout: string) => () => ({
  value: { exitCode: 0, stdout, stderr: '' },
})

test('nothing saved: the row says off', SHOWN, async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', flagScriptPrints('off\n'))

  await $.session.start(START)
  const ui = await $.ui.mount(ROW)

  expect((await ui.find({ type: 'Text', text: /off/ }))?.text).toBe('off')
  expect(await ui.find({ type: 'Text', text: /⚠/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /✔/ })).toBeUndefined()
  await ui.unmount()
})

test('always-on saved: the row shows the check, the level and the scope', SHOWN, async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', flagScriptPrints('ultra machine\n'))

  await $.session.start(START)
  const ui = await $.ui.mount(ROW)

  expect((await ui.find({ type: 'Text', text: /ultra/ }))?.text).toBe('ultra (machine)')
  expect(await ui.find({ type: 'Text', text: /✔/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /⚠/ })).toBeUndefined()
  await ui.unmount()
})
