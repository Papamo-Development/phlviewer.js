/** HLTV omits first-person knife animations, but records the attack sounds. */
export type KnifeAttack = {
  time: number
  entityIndex: number
  action: 'slash' | 'stab-hit' | 'stab-miss'
}

type AttackSound = {
  time: number
  entityIndex: number
  name: string
  pitch: number
  stop: boolean
}

export const knifeAttackFromSound = (sound: AttackSound): KnifeAttack | null => {
  if (sound.stop || sound.entityIndex < 1 || sound.entityIndex > 32) return null
  const name = sound.name.replace(/\\/g, '/').toLowerCase()
  let action: KnifeAttack['action']
  if (name === 'weapons/knife_stab.wav') action = 'stab-hit'
  // CS sends a missed secondary attack's swish at pitch 94.
  else if (/^weapons\/knife_slash[12]\.wav$/.test(name)) action = sound.pitch === 94 ? 'stab-miss' : 'slash'
  else if (/^weapons\/knife_hit(?:[1-4]|wall1)\.wav$/.test(name)) action = 'slash'
  else return null
  return { time: sound.time, entityIndex: sound.entityIndex, action }
}

/** Sounds can decode ahead of the picture; deliver each attack only when it lands. */
export class KnifeAttacks {
  private pending: KnifeAttack[] = []

  add(sound: AttackSound): void {
    const attack = knifeAttackFromSound(sound)
    if (attack) this.pending.push(attack)
  }

  take(time: number): KnifeAttack[] {
    const due = this.pending.filter((attack) => attack.time <= time)
    this.pending = this.pending.filter((attack) => attack.time > time)
    return due
  }

  reset(): void {
    this.pending = []
  }
}

/** Stock knives and skins use these labels instead of a firearm's shoot1. */
export const knifeAttackSequence = (
  labels: readonly string[],
  action: KnifeAttack['action'],
  variant: number
): number | null => {
  const patterns = action === 'slash'
    ? [new RegExp(`^midslash${variant}$`, 'i'), /^midslash/i, /^slash/i, /^attack/i]
    : [action === 'stab-hit' ? /^stab_hit$/i : /^stab_miss$/i, /^stab/i, /^attack/i]
  for (const pattern of patterns) {
    const index = labels.findIndex((label) => pattern.test(label))
    if (index >= 0) return index
  }
  return null
}
