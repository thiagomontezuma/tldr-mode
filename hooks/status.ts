// Pure rules for the optional status line entry: text in, new status out.
// The engine wiring is in register.ts.

export type Status = {
  readonly isOn: boolean
  /** lite, tight or ultra; empty when not known yet. */
  readonly level: string
  /** machine or project when always-on is saved; empty for this session only. */
  readonly scope: string
}

export const OFF: Status = { isOn: false, level: '', scope: '' }

const LEVELS = 'lite|tight|ultra'
const DEFAULT_LEVEL = 'tight'
const STOP = /\b(stop tldr|normal mode)\b/i
const PROMPT_LEVEL = new RegExp(`\\btldr\\b[^\\n]{0,40}?\\b(${LEVELS})\\b`, 'i')
const SAVED = new RegExp(
  `tldr-scope\\.sh["']?\\s+(?:off\\b|set\\s+(machine|project|session)(?:\\s+(${LEVELS}))?)`,
)
const FLAG = new RegExp(`^(${LEVELS}) (machine|project)$`)

export const label = (status: Status): string => {
  if (!status.isOn) return 'tldr off'
  const scope = status.scope ? ` (${status.scope})` : ''
  return `tldr ${status.level || 'on'}${scope}`
}

/** Reads what `tldr-scope.sh status` printed: "<level> <scope>" or "off". */
export const fromFlag = (stdout: string): Status => {
  const match = FLAG.exec(stdout.trim())
  return match ? { isOn: true, level: match[1] ?? '', scope: match[2] ?? '' } : OFF
}

/** The skill's own off phrases, and a level named next to "tldr". */
export const afterPrompt = (status: Status, text: string): Status => {
  if (STOP.test(text)) return { ...status, isOn: false }
  const level = PROMPT_LEVEL.exec(text)?.[1]
  return level ? { ...status, level: level.toLowerCase() } : status
}

/** A Bash command that ran `tldr-scope.sh set ...` or `tldr-scope.sh off`. */
export const afterSavedScope = (status: Status, command: string): Status => {
  const match = SAVED.exec(command)
  if (!match) return status
  const scope = match[1] === 'machine' || match[1] === 'project' ? match[1] : ''
  const level = match[2] ?? (scope ? DEFAULT_LEVEL : status.level)
  return { ...status, level, scope }
}
