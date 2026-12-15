import type { BlockTracker } from '@metamask/eth-block-tracker';
import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';

import { createEthFilterMiddleware } from '../src/index.js';
import type { FilterProvider } from '../src/types.js';

/**
 * Create the filter middleware with a block tracker that is a real event
 * emitter, so that the listeners it holds can be counted.
 *
 * @returns The middleware and the block tracker.
 */
function createMiddleware(): {
  middleware: ReturnType<typeof createEthFilterMiddleware>;
  blockTracker: EventEmitter;
} {
  const blockTracker = Object.assign(new EventEmitter(), {
    getLatestBlock: vi.fn(async () => '0x1'),
  });
  const provider = {
    request: vi.fn(async () => null),
  } as unknown as FilterProvider;
  return {
    middleware: createEthFilterMiddleware({
      blockTracker: blockTracker as unknown as BlockTracker,
      provider,
    }),
    blockTracker,
  };
}

describe('concurrent filter installation', () => {
  it('subscribes to the block tracker once for filters that are installed at the same time', async () => {
    const { middleware, blockTracker } = createMiddleware();

    await Promise.all([
      middleware.newBlockFilter(),
      middleware.newBlockFilter(),
      middleware.newPendingTransactionFilter(),
    ]);

    expect(blockTracker.listenerCount('sync')).toBe(1);
  });

  it('unsubscribes from the block tracker when the filters are destroyed', async () => {
    const { middleware, blockTracker } = createMiddleware();
    await Promise.all([
      middleware.newBlockFilter(),
      middleware.newBlockFilter(),
    ]);

    await middleware.destroy();

    expect(blockTracker.listenerCount('sync')).toBe(0);
  });
});
