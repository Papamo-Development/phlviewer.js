export type ViewModelAnimationLookup = {
  findAnimationSequence: (modelName: string | null, patterns: RegExp[], variant?: number) => number | null
  findAnimationSequenceByLabel: (modelName: string | null, label: string) => number | null
  getAnimationLabel: (modelName: string | null, sequence: number) => string | null
}

export type ViewModelAnimationContext = {
  followedEntityIndex: number | null
  modelName: string | null
  lookup: ViewModelAnimationLookup
}

const FIREARM_EVENT = /^(?:ak47|aug|awp|deagle|elite(?:_(?:left|right))?|famas|fiveseven|g3sg1|galil|glock18|m249|m3|m4a1|mac10|mp5n|p228|p90|scout|sg550|sg552|tmp|ump45|usp|xm1014)$/

export const isFirearmEvent = (weapon: string) => FIREARM_EVENT.test(weapon)

export const shellModelForWeapon = (weapon: string) => {
  if (weapon === 'awp' || weapon === 'scout') return 'models/rshell_big.mdl'
  if (weapon === 'm3' || weapon === 'xm1014') return 'models/shotgunshell.mdl'
  if (/^(?:deagle|elite(?:_(?:left|right))?|fiveseven|glock18|mac10|mp5n|p228|tmp|ump45|usp)$/.test(weapon)) {
    return 'models/pshell.mdl'
  }
  return 'models/rshell.mdl'
}

export const normalizeWeaponName = (name: string) => {
  if (name === 'mp5') return 'mp5n'
  if (name === 'elite_left' || name === 'elite_right') return 'elite'
  return name
}

export const weaponNameFromViewModel = (modelName: string | null) => modelName
  ?.match(/\/v_(?:shield_)?([^/]+)\.mdl$/i)?.[1]
  ?.toLowerCase()

export const weaponNameFromEventResource = (resourceName: string | null | undefined) => resourceName
  ?.replace(/\\/g, '/')
  .match(/events\/([^/]+)\.sc$/i)?.[1]
  ?.toLowerCase() ?? null

const silencerWeaponName = (modelName: string | null) =>
  modelName?.match(/\/v_(usp|m4a1)\.mdl$/i)?.[1]?.toLowerCase() ?? null

export class WeaponPlayback {
  private animationSequence = 0
  private animationSerial = 0
  private lastEntityAnimation: number | null = null
  private lastModelName: string | null = null
  private attackVariant = 0
  private viewModelSilenced = false
  private silencerStates = new Map<string, boolean>()

  reset() {
    this.animationSequence = 0
    this.animationSerial++
    this.lastEntityAnimation = null
    this.lastModelName = null
    this.attackVariant = 0
    this.viewModelSilenced = false
    this.silencerStates.clear()
  }

  getAnimation() {
    return { sequence: this.animationSequence, serial: this.animationSerial }
  }

  invalidateModel() {
    this.lastEntityAnimation = null
    this.lastModelName = null
  }

  prepareAfterSeek(modelName: string | null) {
    this.lastEntityAnimation = null
    this.lastModelName = modelName
  }

  prepareViewpoint(context: ViewModelAnimationContext, entityAnimation: unknown) {
    this.lastModelName = context.modelName
    this.lastEntityAnimation = Number.isFinite(entityAnimation) ? Number(entityAnimation) : null
    const weapon = silencerWeaponName(context.modelName)
    this.viewModelSilenced = weapon !== null && context.followedEntityIndex !== null
      ? this.silencerStates.get(`${context.followedEntityIndex}:${weapon}`) ?? false
      : false
    const idleSequence = context.lookup.findAnimationSequence(context.modelName, [/^idle(?:_|$)/])
    this.setAnimation(idleSequence ?? 0, context, true)
  }

  takeAttackVariant() {
    return this.attackVariant++
  }

  setSilencerState(entityIndex: number, weapon: string, silenced: boolean, context: ViewModelAnimationContext) {
    this.silencerStates.set(`${entityIndex}:${weapon}`, silenced)
    if (entityIndex === context.followedEntityIndex && weapon === silencerWeaponName(context.modelName)) {
      this.viewModelSilenced = silenced
    }
  }

  setAnimation(
    sequence: number,
    context: ViewModelAnimationContext,
    forceRestart = false,
    inferSilencerState = false
  ) {
    if (!Number.isFinite(sequence) || sequence < 0) return
    if (inferSilencerState) this.inferSilencerState(sequence, context)
    const remappedSequence = this.remapSilencerAnimation(sequence, context)
    if (forceRestart || remappedSequence !== this.animationSequence) {
      this.animationSequence = remappedSequence
      this.animationSerial++
    }
  }

  playAction(patterns: RegExp[], variant: number, context: ViewModelAnimationContext) {
    const sequence = context.lookup.findAnimationSequence(context.modelName, patterns, variant)
    if (sequence !== null) this.setAnimation(sequence, context, true)
    return sequence === null ? null : this.animationSequence
  }

  syncModel(context: ViewModelAnimationContext) {
    if (context.modelName === this.lastModelName) return
    this.lastModelName = context.modelName
    this.lastEntityAnimation = null
    const weapon = silencerWeaponName(context.modelName)
    this.viewModelSilenced = weapon !== null && context.followedEntityIndex !== null
      ? this.silencerStates.get(`${context.followedEntityIndex}:${weapon}`) ?? false
      : false
    const drawSequence = context.lookup.findAnimationSequence(context.modelName, [/^draw(?:_|$)/])
    this.setAnimation(drawSequence ?? 0, context, true)
  }

  syncEntityAnimation(sequence: unknown, context: ViewModelAnimationContext) {
    if (!Number.isFinite(sequence) || sequence === this.lastEntityAnimation) return
    this.lastEntityAnimation = Number(sequence)
    this.setAnimation(Number(sequence), context, false, true)
  }

  private inferSilencerState(sequence: number, context: ViewModelAnimationContext) {
    const weapon = silencerWeaponName(context.modelName)
    if (!context.modelName || !weapon || context.followedEntityIndex === null) return
    const label = context.lookup.getAnimationLabel(context.modelName, sequence)
    if (!label) return
    if (label === 'add_silencer') {
      this.setSilencerState(context.followedEntityIndex, weapon, true, context)
    } else if (label === 'detach_silencer' || label.endsWith('_unsil')) {
      this.setSilencerState(context.followedEntityIndex, weapon, false, context)
    } else if (context.lookup.findAnimationSequenceByLabel(context.modelName, `${label}_unsil`) !== null) {
      this.setSilencerState(context.followedEntityIndex, weapon, true, context)
    }
  }

  private remapSilencerAnimation(sequence: number, context: ViewModelAnimationContext) {
    const weapon = silencerWeaponName(context.modelName)
    if (!context.modelName || !weapon) return sequence
    const label = context.lookup.getAnimationLabel(context.modelName, sequence)
    if (!label) return sequence
    if (label === 'add_silencer') {
      if (context.followedEntityIndex !== null) {
        this.setSilencerState(context.followedEntityIndex, weapon, true, context)
      }
      return sequence
    }
    if (label === 'detach_silencer') {
      if (context.followedEntityIndex !== null) {
        this.setSilencerState(context.followedEntityIndex, weapon, false, context)
      }
      return sequence
    }

    const targetLabel = this.viewModelSilenced
      ? label.replace(/_unsil$/, '')
      : label.endsWith('_unsil') ? label : `${label}_unsil`
    return context.lookup.findAnimationSequenceByLabel(context.modelName, targetLabel) ?? sequence
  }
}
