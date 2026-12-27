import test from 'node:test'
import assert from 'node:assert/strict'
import { ViewSeat } from '../src/reel/view-seat.ts'

const player = (entityIndex, model, alive) => ({ entityIndex, model, alive })

test('the view stays with a dead player for a moment, then moves to a living teammate', () => {
  const seat = new ViewSeat(() => 'ct')
  const others = [player(2, 'leet', true), player(3, 'gign', true)]
  const alive = [player(1, 'gign', true), ...others]
  const dead = [player(1, 'gign', false), ...others]
  assert.equal(seat.at(alive, 1, 10), 1)
  assert.equal(seat.at(dead, 1, 12), 1)
  assert.equal(seat.at(dead, 1, 13.5), 3)
  assert.equal(seat.at(alive, 1, 20), 1)
})
