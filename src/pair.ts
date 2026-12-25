import { phone, type Room } from './phone';

export function setupPhone() {
  const panel = document.querySelector<HTMLElement>('#phone');
  if (!panel) return;
  const button = (label: string, click: () => void) => {
    const el = document.createElement('button');
    el.textContent = label;
    el.onclick = () => {
      click();
    };
    return el;
  };
  let cancel: AbortController | undefined;
  let timer = 0;

  function end(reason = '') {
    window.clearTimeout(timer);
    cancel?.abort();
    try {
      phone.close();
    } catch {
      reason = 'Connection closed locally';
    }
    if (reason) {
      panel?.replaceChildren(
        reason,
        button('Retry', start),
        button('Off', end),
      );
    } else {
      panel?.replaceChildren(button('Phone pad', explain));
    }
  }

  function explain() {
    panel?.replaceChildren(
      'Keyboard and phone move both characters. controller.plus provides pairing. Its current code will run in this game and its phone page may count usage.',
      button('Pair phone', start),
      button('Cancel', end),
    );
  }

  function start() {
    const request = new AbortController();
    cancel = request;
    const stop = button('End session', end);
    panel?.replaceChildren('Connecting…', stop);
    const timeout = () => {
      end('Timed out');
    };
    timer = window.setTimeout(timeout, 20000);

    async function connect() {
      const url = 'https://controller.plus/sdk/src/relay-host.mjs';
      const { createRoom } = (await import(/* @vite-ignore */ url)) as {
        createRoom: (options: object) => Promise<Room>;
      };
      const { signal } = request;
      signal.throwIfAborted();
      const opened = await createRoom({
        game: { id: 'inversion', name: 'Inversion' },
        relay: 'https://controller.plus',
        fetchImpl: (url: string, init: RequestInit) =>
          fetch(url, { ...init, signal }),
        maxPlayers: 1,
        localControllers: false,
      });
      if (signal.aborted) {
        opened.close();
        return;
      }
      const qr = new Image();
      qr.alt = 'Scan to join';
      const code = opened.joinCode;
      const invite =
        'Scan to join in your phone browser via controller.plus' +
        (code ? ` or enter ${code}` : '');
      qr.onerror = () => {
        qr.hidden = true;
        if (!code && qr.isConnected) end('QR unavailable');
      };
      qr.src = 'data:image/svg+xml,' + encodeURIComponent(opened.qrSVG);
      let last = '';
      phone.bind(
        opened,
        (status, name) => {
          const message = status + (name ? ' · P1 · ' + name : '');
          if (message === last) return;
          last = message;
          window.clearTimeout(timer);
          if (status !== 'Scan') panel?.replaceChildren(message, stop);
          else panel?.replaceChildren(qr, invite, stop);
          if (status !== 'Paired') timer = window.setTimeout(timeout, 300000);
        },
        end,
      );
    }
    void connect().catch(() => {
      if (!request.signal.aborted) end('Pairing failed');
    });
  }

  panel.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.stopPropagation();
  });
  window.addEventListener('pagehide', () => {
    end();
  });
  end();
}
