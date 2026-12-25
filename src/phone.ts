interface Seat {
  id: string;
  name: string;
  connected: boolean;
}
type Status = 'Scan' | 'Paired' | 'Reconnecting';
interface Sender {
  playerId: string;
}

export interface Room {
  players: Map<string, Seat>;
  qrSVG: string;
  joinCode: string | null;
  closed: boolean;
  close(): void;
  view(id: string, view: object): void;
  session: {
    on(type: 'state' | 'disconnected', fn: () => void): void;
  };
  on(type: 'leave' | 'disconnect' | 'removed', fn: (e: Sender) => void): void;
  on(type: 'error', fn: (e: { code?: string }) => void): void;
  on(type: 'event', fn: (e: Sender & { event: string }) => void): void;
  on(
    type: 'input',
    fn: (e: Sender & { input: { buttons: number[] } }) => void,
  ): void;
}

function controls(level: number, attempt: number) {
  const tap = (event: 'invert' | 'restart', label: string, color: string) => ({
    id: event,
    event,
    label,
    color,
  });
  const row = (...keys: object[]) => ({
    type: 'keys',
    shape: 'tile',
    columns: keys.length,
    keys,
  });
  return {
    kind: 'surface',
    surface: {
      v: 1,
      id: `inversion/${String(level)}/${String(attempt)}`,
      root: {
        type: 'column',
        children: [
          {
            type: 'lcd',
            title: 'INVERSION',
            text: `Level ${String(level)} · Try ${String(attempt)}`,
            sub: 'Move blue · Both jump',
          },
          row(
            tap('invert', 'Invert', '#01fff1'),
            tap('restart', 'Restart', '#ff5078'),
          ),
          row(
            { id: 'left', label: 'Left', button: 14 },
            { id: 'right', label: 'Right', button: 15 },
            { id: 'jump', label: 'Jump', button: 0, color: '#01fff1' },
          ),
        ],
      },
    },
  };
}

export class Phone {
  left = false;
  right = false;
  jump = false;
  private room?: Room;
  private level = 0;
  private attempt = 0;
  private actions?: { invert(): void; restart(): void };
  private refresh?: () => void;

  play(level: number, invert: () => void, restart: () => void) {
    this.attempt = this.level === level ? this.attempt + 1 : 1;
    this.level = level;
    this.actions = { invert, restart };
    this.refresh?.();
  }

  pause() {
    this.actions = undefined;
    this.release();
  }

  close() {
    this.release();
    this.refresh = undefined;
    const room = this.room;
    this.room = undefined;
    room?.close();
  }

  private release() {
    this.left = this.right = this.jump = false;
  }

  bind(
    room: Room,
    show: (status: Status, name?: string) => void,
    end: (reason: string) => void,
  ) {
    this.room = room;
    let seat: Seat | undefined;
    let online = false;

    const away = () => {
      if (room.closed) return;
      online = false;
      this.release();
      show('Reconnecting', seat?.name);
    };
    this.refresh = () => {
      if (seat && online && this.actions) {
        try {
          room.view(seat.id, controls(this.level, this.attempt));
        } catch {
          end('Pad unavailable');
        }
      }
    };
    // The host can reconnect without a join event. Never transfer a reserved seat.
    const sync = () => {
      if (room.closed) return;
      const player = room.players.values().next().value;
      if (seat && player?.id !== seat.id) {
        end('Seat expired');
      } else if (!player) {
        show('Scan');
      } else if (!player.connected) {
        seat = player;
        away();
      } else if (online && seat === player) {
        show('Paired', player.name);
      } else {
        this.release();
        seat = player;
        online = true;
        show('Paired', seat.name);
        this.refresh?.();
      }
    };
    room.session.on('state', sync);
    room.session.on('disconnected', away);
    room.on('leave', away);
    room.on('disconnect', away);
    room.on('removed', () => {
      end('Seat expired');
    });
    room.on('error', ({ code }) => {
      if (code) end('Room error');
    });
    // RelayRoom supplies full snapshots, including neutral on stale input.
    room.on('input', ({ playerId, input: { buttons } }) => {
      if (room.closed || !online || playerId !== seat?.id || !this.actions)
        return;
      this.left = !!buttons[14];
      this.right = !!buttons[15];
      this.jump = !!buttons[0];
    });
    room.on('event', ({ playerId, event }) => {
      if (room.closed || !online || playerId !== seat?.id) return;
      if (event === 'controller-leave') end('');
      if (event === 'invert') this.actions?.invert();
      if (event === 'restart') this.actions?.restart();
    });
    sync();
  }
}

export const phone = new Phone();
