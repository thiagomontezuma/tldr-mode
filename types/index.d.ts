export type Status = {
  readonly isOn: boolean
  /** lite, tight or ultra; empty when not known yet. */
  readonly level: string
  /** machine or project when always-on is saved; empty for this session only. */
  readonly scope: string
}

declare module 'claude-code' {
  interface PluginState {
    'tldr-mode': { status: Status }
  }
}
