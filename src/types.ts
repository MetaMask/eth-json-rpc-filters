import type EthQuery from '@metamask/eth-query';
import type { Json } from '@metamask/utils';

/**
 * The part of a provider that this package uses: `request` to query blocks and
 * `sendAsync`, which `@metamask/eth-query` uses to query logs.
 *
 * This is not `InternalProvider`, because that type is generic over the
 * middleware context, and a provider with a more specific context, such as the
 * one that `NetworkController` creates, is not assignable to the default.
 */
export type FilterProvider = ConstructorParameters<typeof EthQuery>[0] & {
  request(args: {
    id: number;
    jsonrpc: '2.0';
    method: string;
    params: Json[];
  }): Promise<Json>;
};
