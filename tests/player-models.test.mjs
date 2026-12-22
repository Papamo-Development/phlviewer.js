import assert from 'node:assert/strict'
import { test } from 'node:test'
import { playerModelName } from '../src/reel/assets.ts'
import { teamOfModel } from '../src/reel/effect-rules.ts'

test('a stock body model path gives its model name', () => {
  assert.equal(playerModelName('models/player/gign/gign.mdl'), 'gign')
})

test('1.6 Competitive characters, set on the entity only, still have a team', () => {
  const ct = playerModelName('models/16competitive/player_ct/5b082b204d47b8d6/p.mdl')
  const t = playerModelName('models/16competitive/player_t/6995ea9ad5fa6f35/p.mdl')
  assert.equal(teamOfModel(ct), 'ct')
  assert.equal(teamOfModel(t), 'terrorist')
  assert.equal(playerModelName('models/p_ak47.mdl'), '')
})
