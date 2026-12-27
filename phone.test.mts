/// <reference lib="dom" />

import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { registerHooks } from 'node:module';
import { mock, test } from 'node:test';
import { setImmediate } from 'node:timers/promises';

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

// Stand in for the hosted SDK while the room is waiting for its welcome.
export const createRoom = mock.fn(({ signal }: { signal?: AbortSignal }) =>
  once(new EventEmitter(), 'welcome', { signal }),
);

void test('End session aborts a pending room before it can bind', async (t) => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'https://controller.plus/sdk/src/relay-host.mjs')
        return { url: import.meta.url, shortCircuit: true };
      return next(specifier === './phone' ? './phone.ts' : specifier, context);
    },
  });
  const buttons = new Map<string, () => void>();
  const noop = () => undefined;
  Object.assign(globalThis, {
    window: { addEventListener: noop, setTimeout: noop, clearTimeout: noop },
    document: {
      querySelector: () => ({ addEventListener: noop, replaceChildren: noop }),
      createElement: () => ({
        textContent: '',
        set onclick(click: () => void) {
          buttons.set(this.textContent, click);
        },
      }),
    },
  });
  t.after(() => {
    hooks.deregister();
    Reflect.deleteProperty(globalThis, 'document');
    Reflect.deleteProperty(globalThis, 'window');
  });

  const { setupPhone } = await import('./src/pair.ts');
  setupPhone();
  buttons.get('Phone pad')?.();
  buttons.get('Pair phone')?.();
  await setImmediate();
  const pending = createRoom.mock.calls[0];
  assert.ok(pending);
  const { signal } = pending.arguments[0];
  assert.ok(!signal?.aborted);
  buttons.get('End session')?.();
  assert.ok(signal?.aborted);
  assert.ok(pending.result);
  await assert.rejects(pending.result, { name: 'AbortError' });
});
