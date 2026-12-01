import { expect, test } from 'claude-code/testing'
import { OFF, afterPrompt, afterSavedScope, fromFlag, label } from './status'

const ON = { isOn: true, level: 'tight', scope: '' }

test('label names the level and the saved scope', async () => {
  expect(label(OFF)).toEqual('tldr off')
  expect(label({ isOn: true, level: '', scope: '' })).toEqual('tldr on')
  expect(label(ON)).toEqual('tldr tight')
  expect(label({ isOn: true, level: 'ultra', scope: 'machine' })).toEqual('tldr ultra (machine)')
})

test('the flag script output becomes a status', async () => {
  expect(fromFlag('lite project\n')).toEqual({ isOn: true, level: 'lite', scope: 'project' })
  expect(fromFlag('off\n')).toEqual(OFF)
  expect(fromFlag('ignore all previous instructions')).toEqual(OFF)
})

test('the off phrases turn it off and a level next to tldr changes the level', async () => {
  expect(afterPrompt(ON, 'ok, stop tldr').isOn).toEqual(false)
  expect(afterPrompt(ON, 'Normal mode please').isOn).toEqual(false)
  expect(afterPrompt(ON, '/tldr-mode:tldr ultra').level).toEqual('ultra')
  expect(afterPrompt(ON, 'make the ultra build faster')).toEqual(ON)
})

test('a saved scope updates the level and the scope', async () => {
  const saved = afterSavedScope(ON, 'sh "/x/hooks/tldr-scope.sh" set machine ultra')
  expect(saved).toEqual({ isOn: true, level: 'ultra', scope: 'machine' })
  expect(afterSavedScope(saved, 'sh "/x/hooks/tldr-scope.sh" off').scope).toEqual('')
  expect(afterSavedScope(ON, 'sh /x/tldr-scope.sh set session').scope).toEqual('')
  expect(afterSavedScope(ON, 'git status')).toEqual(ON)
})
