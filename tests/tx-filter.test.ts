import { describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { TxFilter } from '../src/tx-filter.js';
import type { FilterProvider } from '../src/types.js';

/**
 * Create a provider whose `eth_getBlockByNumber` returns a block that holds a
 * single transaction named after the requested block number.
 *
 * @returns The provider and its `request` mock.
 */
type RequestMock = Mock<
  (args: { params: unknown[] }) => Promise<{
    hash: string;
    parentHash: string;
    transactions: string[];
  }>
>;

function createProvider(): {
  provider: FilterProvider;
  request: RequestMock;
} {
  const request = vi.fn(async ({ params }: { params: unknown[] }) => ({
    hash: `0xhash${String(params[0])}`,
    parentHash: '0x0',
    transactions: [`tx-in-${String(params[0])}`],
  }));
  return { provider: { request } as unknown as FilterProvider, request };
}

describe('TxFilter', () => {
  it('collects the transactions of the blocks after the old block, up to the new block', async () => {
    const { provider, request } = createProvider();
    const filter = new TxFilter({ provider });

    await filter.update({ oldBlock: '0x1', newBlock: '0x3' });

    expect(request.mock.calls.map(([{ params }]) => params[0])).toStrictEqual([
      '0x2',
      '0x3',
    ]);
    expect(filter.getChangesAndClear()).toStrictEqual([
      'tx-in-0x2',
      'tx-in-0x3',
    ]);
  });

  it('only queries the new block on the first sync, when there is no old block', async () => {
    const { provider, request } = createProvider();
    const filter = new TxFilter({ provider });

    await filter.update({ oldBlock: null, newBlock: '0x5' });

    expect(request.mock.calls.map(([{ params }]) => params[0])).toStrictEqual([
      '0x5',
    ]);
    expect(filter.getChangesAndClear()).toStrictEqual(['tx-in-0x5']);
  });
});
