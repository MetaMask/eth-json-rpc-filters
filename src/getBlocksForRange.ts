import type { InternalProvider } from '@metamask/eth-json-rpc-provider';
import type { Json } from '@metamask/utils';

export type Block = {
  hash: string;
  parentHash: string;
  transactions: string[];
  [key: string]: Json;
};

export async function getBlocksForRange({
  provider,
  fromBlock,
  toBlock,
}: {
  provider: InternalProvider;
  fromBlock?: string | null;
  toBlock: string;
}): Promise<Block[]> {
  const startBlock =
    fromBlock === undefined || fromBlock === null || fromBlock === ''
      ? toBlock
      : fromBlock;

  const fromBlockNumber = hexToInt(startBlock);
  const toBlockNumber = hexToInt(toBlock);
  const blockCountToQuery = toBlockNumber - fromBlockNumber + 1;
  // load all blocks from old to new (inclusive)
  const missingBlockNumbers = Array(blockCountToQuery)
    .fill(undefined)
    .map((_, index) => fromBlockNumber + index)
    .map(intToHex);
  const blockBodies = await Promise.all(
    missingBlockNumbers.map((blockNum) =>
      query(provider, 'eth_getBlockByNumber', [blockNum, false]),
    ),
  );
  return blockBodies.filter((block): block is Block => block !== null);
}

function hexToInt(hexString: string): number {
  return Number.parseInt(hexString, 16);
}

function intToHex(value: number): string {
  return `0x${value.toString(16)}`;
}

async function query(
  provider: InternalProvider,
  method: string,
  params: Json[],
): Promise<Block | null> {
  for (let i = 0; i < 3; i++) {
    try {
      // TODO: This should be `return await`, so that a rejected request is
      // retried. It is not awaited, to keep the behaviour from before the
      // migration.
      // oxlint-disable-next-line typescript/return-await
      return provider.request({
        id: 1,
        jsonrpc: '2.0',
        method,
        params,
      }) as Promise<Block | null>;
    } catch (error) {
      const message =
        error instanceof Error ? (error.stack ?? error.message) : String(error);
      console.error(`provider.request failed: ${message}`);
    }
  }
  return null;
}
