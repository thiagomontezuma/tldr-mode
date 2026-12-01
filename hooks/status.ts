// Pure rules for the optional indicator: text in, new status out.
// The engine wiring is in register.tsx.

import type { Status } from '../types'

export const OFF: Status = { isOn: false, level: '', scope: '' }

const LEVELS = 'lite|tight|ultra'
const DEFAULT_LEVEL = 'tight'
const STOP = /\b(stop tldr|normal mode)\b/i
const PROMPT_LEVEL = new RegExp(`\\btldr\\b[^\\n]{0,40}?\\b(${LEVELS})\\b`, 'i')
const SAVED = new RegExp(
  `tldr-scope\\.sh["']?\\s+(?:off\\b|set\\s+(machine|project|session)(?:\\s+(${LEVELS}))?)`,
)
const ARGUMENTS = /^ARGUMENTS:[ \t]*(.*)$/m
const TURN_OFF = /\b(off|stop|disable)\b/i
const ANY_LEVEL = new RegExp(`\\b(${LEVELS})\\b`, 'i')
const PROMPT_OFF = /\btldr\b[^\n]{0,20}?\b(off|stop|disable)\b/i
const FLAG =new RegExp(`^(${LEVELS}) (machine|project)$`)

/** The words after the plugin's name: "off", "on", "tight", "ultra (machine)". */
export const detail = (status: Status): string => {
  if (!status.isOn) return 'off'
  const scope = status.scope ? ` (${status.scope})` : ''
  return `${status.level || 'on'}${scope}`
}

/** Reads what `tldr-scope.sh status` printed: "<level> <scope>" or "off". */
export const fromFlag = (stdout: string): Status => {
  const match = FLAG.exec(stdout.trim())
  return match ? { isOn: true, level: match[1] ?? '', scope: match[2] ?? '' } : OFF
}

/**
 * The skill was invoked. Its text ends with "ARGUMENTS: ..." when the slash
 * command carried any: "turn off" must not read as on, "ultra" sets the level.
 */
export const afterSkill = (status: Status, text: string): Status => {
  const typed = ARGUMENTS.exec(text)?.[1] ?? ''
  if (TURN_OFF.test(typed)) return { ...status, isOn: false }
  const level = ANY_LEVEL.exec(typed)?.[1]
  return { ...status, isOn: true, level: level ? level.toLowerCase() : status.level }
}

/** The skill's own off phrases, and a level named next to "tldr". */
export const afterPrompt = (status: Status, text: string): Status => {
  if (STOP.test(text) || PROMPT_OFF.test(text)) return { ...status, isOn: false }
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
