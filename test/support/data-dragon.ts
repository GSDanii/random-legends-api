import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

const champion = (
  id: string,
  key: number,
  name: string,
  tags: string[],
  skins: object[] = [{ num: 0, name: 'default' }],
) => ({
  id,
  key: String(key),
  name,
  title: `the ${name}`,
  lore: `Lore of ${name}`,
  partype: 'Mana',
  info: { attack: 1, difficulty: 5 },
  tags,
  allytips: ['Stay close'],
  enemytips: [],
  stats: { hp: 600, attackspeed: 0.651 },
  skins,
});

export const item = (name: string, overrides: object = {}) => ({
  name,
  gold: { total: 3000, purchasable: true },
  tags: ['Damage'],
  maps: { '11': true },
  ...overrides,
});

function publishedData() {
  return {
    champions: {
      Ahri: champion(
        'Ahri',
        103,
        'Ahri',
        ['Mage', 'Assassin'],
        // Out of order, so that only the query can sort them.
        [
          { num: 1, name: 'Dynasty Ahri' },
          { num: 2, name: 'Dynasty Ahri (Ruby)', parentSkin: 1 },
          { num: 0, name: 'default' },
        ],
      ),
      MonkeyKing: champion('MonkeyKing', 62, 'Wukong', ['Fighter', 'Tank']),
      Annie: champion('Annie', 1, 'Annie', ['Mage']),
      // Sorts before Wukong by name, but after MonkeyKing by id.
      Sona: champion('Sona', 37, 'Sona', ['Support']),
    } as Record<string, object>,
    items: {
      '1001': item('Boots', { gold: { total: 300, purchasable: true }, tags: ['Boots'] }),
      '3006': item('Greaves', { tags: ['Boots'], from: ['1001'] }),
      '3031': item('Edge'),
      '3032': item('Terminus'),
      '3033': item('Reminder'),
      '3034': item('Regards'),
      '3035': item('Whisper'),
      '2003': item('Potion', { consumed: true, tags: ['Consumable'] }),
      // Each breaks a single condition of an item that a build can use.
      '4001': item('Other map', { maps: { '11': false } }),
      '4002': item('Not in store', { inStore: false }),
      '4003': item('Champion only', { requiredChampion: 'Ahri' }),
      '4004': item('Ally only', { requiredAlly: 'Ornn' }),
      '4005': item('Not for sale', { gold: { total: 3000, purchasable: false } }),
      '4006': item('Used up', { consumed: true }),
      '4007': item('Component', { into: ['3031'] }),
      // The real list has unused entries like this one.
      '2008': item('', { gold: { total: 0, purchasable: false } }),
    } as Record<string, object>,
  };
}

/** Stands in for Data Dragon. Tests change what it publishes. */
export class FakeDataDragon {
  version = '1.0.0';
  data = publishedData();
  failing = false;
  /** Sent as it is, instead of any answer. */
  garbled: string | undefined;
  /** Answers little by little and never ends. */
  dripping = false;
  readonly requests: string[] = [];
  /** Champion downloads held back until this many are waiting, to make synchronisations overlap. */
  holdUntil = 1;
  /** Runs before the champions are sent, to change something in the middle of a synchronisation. */
  whileDownloading: () => Promise<void> = () => Promise.resolve();
  private held: (() => void)[] = [];

  private readonly server = createServer((request, response) => {
    const path = request.url ?? '';
    this.requests.push(path);
    const send = (body: unknown) => {
      response.writeHead(this.failing ? 500 : 200, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    };
    if (this.garbled !== undefined) {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(this.garbled);
      return;
    }
    if (this.dripping) {
      response.writeHead(200, { 'content-type': 'application/json' });
      const drip = setInterval(() => response.write(' '), 10);
      response.on('close', () => clearInterval(drip));
      return;
    }
    const root = `/cdn/${this.version}/data/en_US`;

    if (path === '/api/versions.json') return send([this.version, 'lolpatch_3.7']);
    if (path === `${root}/item.json`) return send({ data: this.data.items });
    if (path === `${root}/championFull.json`) {
      this.held.push(() => send({ data: this.data.champions }));
      if (this.held.length >= this.holdUntil) void this.release();
      return;
    }
    response.writeHead(404).end();
  });

  private async release(): Promise<void> {
    await this.whileDownloading();
    this.held.splice(0).forEach((send) => send());
  }

  reset(): void {
    this.version = '1.0.0';
    this.data = publishedData();
    this.failing = false;
    this.garbled = undefined;
    this.dripping = false;
    this.holdUntil = 1;
    this.whileDownloading = () => Promise.resolve();
    this.requests.length = 0;
  }

  async start(): Promise<string> {
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    const { port } = this.server.address() as AddressInfo;
    return `http://127.0.0.1:${port}`;
  }

  async stop(): Promise<void> {
    await new Promise((resolve) => this.server.close(resolve));
  }
}
