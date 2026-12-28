import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

export interface RiotReply {
  status?: number;
  /** Sent as JSON. */
  body?: unknown;
  /** Sent as it is, instead of the body. */
  raw?: string;
  headers?: Record<string, string>;
  delayMs?: number;
  /** Answers little by little for much longer than the client waits. */
  dripping?: boolean;
  /** Closes the connection without answering. */
  hangUp?: boolean;
}

/** Stands in for the Riot API. Each path starts with the host, such as `/euw1/lol/...`. */
export class FakeRiot {
  readonly requests: { path: string; key: string | undefined }[] = [];
  private readonly replies = new Map<string, RiotReply[]>();

  private readonly server = createServer((request, response) => {
    const path = request.url ?? '';
    const key = request.headers['x-riot-token'];
    this.requests.push({ path, key: Array.isArray(key) ? key[0] : key });

    const queue = this.replies.get(path);
    const reply = (queue && queue.length > 1 ? queue.shift() : queue?.[0]) ?? { status: 404 };
    if (reply.hangUp) {
      request.socket.destroy();
      return;
    }
    const writeHead = () =>
      response.writeHead(reply.status ?? 200, {
        'content-type': 'application/json',
        ...reply.headers,
      });
    if (reply.dripping) {
      writeHead();
      const drip = setInterval(() => response.write(' '), 10);
      // It ends long after any time limit, so that without one a test fails instead of hanging.
      const end = setTimeout(() => response.end(), 2_000);
      response.on('close', () => {
        clearInterval(drip);
        clearTimeout(end);
      });
      return;
    }
    setTimeout(() => {
      writeHead();
      response.end(reply.raw ?? JSON.stringify(reply.body ?? {}));
    }, reply.delayMs ?? 0);
  });

  /** The replies of the following requests to the path, in order. The last one repeats. */
  reply(path: string, ...replies: RiotReply[]): void {
    this.replies.set(path, replies);
  }

  reset(): void {
    this.replies.clear();
    this.requests.length = 0;
  }

  /** The value for `RIOT_API_URL`. */
  async start(): Promise<string> {
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    const { port } = this.server.address() as AddressInfo;
    return `http://127.0.0.1:${port}/{host}`;
  }

  async stop(): Promise<void> {
    this.server.closeAllConnections();
    await new Promise((resolve) => this.server.close(resolve));
  }
}
