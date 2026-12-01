import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Status } from '../types'
import { OFF, afterPrompt, afterSavedScope, afterSkill, detail, fromFlag } from './status'

const NAME = 'tldr-mode'
const ON_ICON = '✔' // heavy check mark
const OFF_ICON = '⚠️' // warning sign, wide form
const ON_COLOR = 'success'
const OFF_COLOR = 'warning'
// A terminal spaces in whole rows: 0 puts the row right under the hint line,
// 1 leaves one blank row between them.
const ROWS_BELOW_HINT = 1
// The engine already indents everything drawn at this site, so adding none
// here lines the row up with the start of its own hint line.
const HINT_INDENT = 0

const status = atom({ plugin: 'tldr-mode', key: 'status' } as const, OFF)

type Runner = {
  readonly plugin: { readonly root: string }
  readonly process: {
    run(argv: readonly string[], init: { cwd: string }): Promise<{ stdout: string }>
  }
}

const savedAlwaysOn = async ($: Runner, cwd: string): Promise<Status> => {
  try {
    const script = `${$.plugin.root}/hooks/tldr-scope.sh`
    const ran = await $.process.run(['sh', script, 'status'], { cwd })
    return fromFlag(ran.stdout)
  } catch {
    // No sh, or the script could not run: always-on cannot be on either.
    return OFF
  }
}

// Optional row under the prompt's hint line: a green check with the level and saved scope
// when tldr is on, a yellow warning with "off" when it is not.
// Off unless the user turns on the plugin's "showStatus" option.
export const register: Register = (on, options) => {
  if (options.showStatus !== true) return

  on('session.start', async ($, e, next) => {
    const saved = await savedAlwaysOn($, e.cwd)
    // A reload runs this again: keep a session-only "on" when nothing is saved.
    await update($, status, was => (saved.isOn ? saved : { ...was, scope: '' }))
    return next(e)
  })

  on('skill.prompt', async ($, e, next) => {
    if (e.skill === 'tldr' || e.skill === `${$.plugin.name}:tldr`) {
      await update($, status, was => afterSkill(was, e.text))
    }
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    await update($, status, was => afterPrompt(was, e.text))
    return next(e)
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await update($, status, was => afterSavedScope(was, e.command))
    }
    return ran
  })

  // The hint line under the prompt holds the engine's mode labels ("auto mode
  // on"). Keep that line as the engine draws it and add our row beneath it.
  on('ui.render', { component: 'PromptHint' }, async ($, e, next) => {
    const hintLine = await next(e)
    const now = await read($, status)
    const { Box, Text } = $.ui.resolve(e)
    const color = now.isOn ? ON_COLOR : OFF_COLOR

    return (
      <Box flexDirection="column">
        {hintLine}
        <Box marginTop={ROWS_BELOW_HINT} paddingLeft={HINT_INDENT}>
          <Text color={color}>{now.isOn ? ON_ICON : OFF_ICON} </Text>
          <Text>{NAME} </Text>
          <Text color={color}>{detail(now)}</Text>
        </Box>
      </Box>
    )
  })
}
