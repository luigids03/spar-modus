import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Stufe } from '../types'

const PANE = 'spar-modus'
const KLEIN = 'haiku'

const isOn = atom({ plugin: 'spar-modus', key: 'isOn' } as const, true, { shape: 'on-1' })
const stufe = atom({ plugin: 'spar-modus', key: 'stufe' } as const, 'gross' as Stufe, { shape: 'stufe-1' })
const lastModel = atom({ plugin: 'spar-modus', key: 'lastModel' } as const, '', { shape: 'model-1' })

// shortcut: Stichwort-Heuristik statt Klassifizierer, bei vielen Fehlgriffen ein Haiku-Urteil einbauen.
const ARBEIT =
  /\b(bau|baue|erstell|implementier|programmier|fix|repar|debug|refactor|install|analysier|review|audit|plan|schreib|code|datei|ordner|projekt|mod|plugin|skript|script|test|recherch|vergleich)/i

export function einstufen(text: string): Stufe {
  const kurz = text.length <= 200 && text.split('\n').length <= 3
  return kurz && !text.includes('```') && !ARBEIT.test(text) ? 'klein' : 'gross'
}

export function anzeige(model: string): string {
  return /haiku/i.test(model) ? `Haiku (klein)` : model
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'spar-modus', description: 'Spar-Modus-Panel öffnen' })
    void $.ui.open({ id: PANE, title: 'Spar-Modus' })
    return next(e)
  })

  on('command.run', { command: 'spar-modus' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Spar-Modus' })
    return { text: 'Spar-Modus-Panel geöffnet.' }
  })

  on('prompt.submit', async ($, e, next) => {
    // Slash-Befehle und Skills gelten als richtige Arbeit.
    await update($, stufe, () => (e.command ? 'gross' : einstufen(e.text)))
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) return yield* next(e)
    const klein = (await read($, isOn)) && (await read($, stufe)) === 'klein'
    const model = klein ? KLEIN : e.model
    await update($, lastModel, () => model)
    $.ui.status(`Antwort: ${anzeige(model)}`)
    return yield* next(klein ? { ...e, model } : e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const an = await read($, isOn)
    const zuletzt = await read($, lastModel)
    return (
      <Box flexDirection="column">
        <Text bold>Spar-Modus: {an ? 'AN' : 'AUS'}</Text>
        <Button key="toggle" onPress={() => update($, isOn, v => !v)}>
          {an ? 'Ausschalten' : 'Einschalten'}
        </Button>
        <Text dimColor>Zuletzt geantwortet: {zuletzt ? anzeige(zuletzt) : 'noch keine Antwort'}</Text>
        <Text dimColor>Kurze Fragen ohne Arbeits-Stichwörter gehen an Haiku.</Text>
      </Box>
    )
  })
}
