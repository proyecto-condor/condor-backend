import { lookup } from 'node:dns';
import { isIP, type LookupFunction } from 'node:net';
import { isPublicAddress } from './public-address';

export const NOT_PUBLIC = 'host is not public';

type AddressRule = (address: string) => boolean;

/** An IP literal skips the DNS lookup, so it needs its own check before connecting. */
export function isPrivateLiteral(hostname: string, isPublic: AddressRule = isPublicAddress) {
  const host = hostname.replace(/^\[|\]$/g, '');
  return isIP(host) !== 0 && !isPublic(host);
}

/** Checked at connection time, so a DNS answer cannot change between the check and the request. */
export function publicLookup(isPublic: AddressRule = isPublicAddress): LookupFunction {
  return (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) return callback(error, []);
      const first = addresses[0];
      if (!first || !addresses.every((entry) => isPublic(entry.address))) {
        return callback(new Error(NOT_PUBLIC), []);
      }
      if (options.all) return callback(null, addresses);
      callback(null, first.address, first.family);
    });
  };
}
