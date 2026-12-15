import type { FilterProvider } from './types.js';

import { BaseFilter } from './base-filter.js';
import type { FilterUpdate } from './base-filter.js';
import { getBlocksForRange } from './getBlocksForRange.js';
import { incrementHexInt } from './hexUtils.js';

export class TxFilter extends BaseFilter<string> {
  readonly type = 'tx';

  readonly provider: FilterProvider;

  constructor({ provider }: { provider: FilterProvider }) {
    super();
    this.provider = provider;
  }

  override async update({ oldBlock }: FilterUpdate): Promise<void> {
    // TODO: This queries an empty range (`fromBlock` is after `toBlock`), so the
    // filter never returns any transaction. This is the behaviour from before
    // the migration.
    const toBlock = oldBlock as string;
    const fromBlock = incrementHexInt(oldBlock);
    const blocks = await getBlocksForRange({
      provider: this.provider,
      fromBlock,
      toBlock,
    });
    const blockTxHashes: string[] = [];
    for (const block of blocks) {
      blockTxHashes.push(...block.transactions);
    }
    // add to results
    this.addResults(blockTxHashes);
  }
}
