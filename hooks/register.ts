import type { Register } from 'claude-code'
import { OFF, afterPrompt, afterSavedScope, fromFlag, label, type Status } from './status'

type StatusLine = { readonly ui: { status(text: string | undefined): void } }

// ponytail: the status lives in a module variable, so a plugin reload forgets a
// session-only "on" until the next change. Move it to $.state if that matters.
let current: Status = OFF

const show = ($: StatusLine, next: Status): void => {
  current = next
  $.ui.status(label(next))
}

// Optional status line entry: "tldr off", "tldr tight", "tldr ultra (machine)".
// Off unless the user turns on the plugin's "showStatus" option.
export const register: Register = (on, options) => {
  if (options.showStatus !== true) return

  on('session.start', async ($, e, next) => {
    try {
      const script = `${$.plugin.root}/hooks/tldr-scope.sh`
      const ran = await $.process.run(['sh', script, 'status'], { cwd: e.cwd })
      show($, fromFlag(ran.stdout))
    } catch {
      // No sh, or the script could not run: always-on cannot be on either.
      show($, OFF)
    }
    return next(e)
  })

  on('skill.prompt', ($, e, next) => {
    if (e.skill === 'tldr' || e.skill === `${$.plugin.name}:tldr`) {
      show($, { ...current, isOn: true })
    }
    return next(e)
  })

  on('prompt.submit', ($, e, next) => {
    show($, afterPrompt(current, e.text))
    return next(e)
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      show($, afterSavedScope(current, e.command))
    }
    return ran
  })
}
