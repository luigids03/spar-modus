export type Stufe = 'klein' | 'gross'

declare module 'claude-code' {
  interface PluginState {
    'spar-modus': {
      isOn: Shaped<boolean>
      stufe: Shaped<Stufe>
      lastModel: Shaped<string>
    }
  }
}
