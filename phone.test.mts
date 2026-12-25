import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';

import { Phone } from './src/phone.ts';

function setup() {
  const phone = new Phone();
  const seat = { id: 'a', name: 'Guest', connected: true };
  const room = Object.assign(new EventEmitter(), {
    session: new EventEmitter(),
    players: new Map([[seat.id, seat]]),
    closed: false,
    close() {
      this.closed = true;
    },
    qrSVG: '',
    joinCode: null,
    view: (id: string) => {
      assert.equal(id, seat.id);
    },
  });
  let taps = 0;
  phone.play(
    1,
    () => {
      taps++;
    },
    () => assert.fail(),
  );
  phone.bind(
    room,
    () => undefined,
    () => {
      phone.close();
    },
  );
  return { phone, room, taps: () => taps, seat };
}

void test('shared holds clear on loss and only the same seat resumes', () => {
  const { phone, room, seat, taps } = setup();
  const buttons = Array<number>(16).fill(0);
  buttons[0] = buttons[15] = 1;
  const hold = () => room.emit('input', { playerId: 'a', input: { buttons } });
  hold();
  const held = () => [phone.left, phone.right, phone.jump];
  assert.deepEqual(held(), [false, true, true]);
  room.session.emit('disconnected');
  hold();
  assert.deepEqual(held(), [false, false, false]);
  room.session.emit('state');
  hold();
  assert.deepEqual(held(), [false, true, true]);
  room.emit('event', { playerId: 'b', event: 'invert' });
  room.emit('event', { playerId: 'a', event: 'invert' });
  assert.equal(taps(), 1);
  room.emit('leave', { playerId: 'a' });
  assert.deepEqual(held(), [false, false, false]);
  room.players.clear();
  room.players.set('b', { ...seat, id: 'b' });
  room.session.emit('state');
  assert.ok(room.closed);
});

void test('only the sender can give up the phone seat', () => {
  const { room } = setup();
  const leave = (playerId: string) =>
    room.emit('event', {
      playerId,
      event: 'controller-leave',
      payload: { playerId: playerId === 'a' ? 'b' : 'a' },
    });
  leave('b');
  assert.equal(room.closed, false);
  leave('a');
  assert.equal(room.closed, true);
});
