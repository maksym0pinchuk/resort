/**
 * Port contract only. No infrastructure imports allowed.
 *
 * Port: CatalogCache.
 *
 * Implemented by infrastructure adapters.
 * Current: InMemoryCacheProvider
 * Future:  IndexedDBCacheProvider, BroadcastChannelCacheProvider, ServiceWorkerCacheProvider
 *
 * Rules:
 *   - get(key)              → value or null (null if absent or expired)
 *   - set(key, value)       → stores with metadata (ttl, tags, version)
 *   - has(key)              → true only if present AND not expired
 *   - delete(key)           → removes a single entry
 *   - invalidate(prefix)    → removes all entries whose key starts with prefix
 *   - getOrSet(...)         → standard cache-aside + optional stale-while-revalidate
 *   - subscribe(key, fn)    → reactive updates (SWR background refresh, invalidation)
 */
export class ICatalogCache {
  /** @param {string} key @returns {any | null} */
  get(key) { throw new Error('ICatalogCache.get — not implemented'); }

  /**
   * @param {string} key
   * @param {any}    value
   * @param {{ ttl?: number, tags?: string[], version?: string | null }} [options]
   */
  set(key, value, options) { throw new Error('ICatalogCache.set — not implemented'); }

  /** @param {string} key @returns {boolean} */
  has(key) { throw new Error('ICatalogCache.has — not implemented'); }

  /** @param {string} key */
  delete(key) { throw new Error('ICatalogCache.delete — not implemented'); }

  /** @param {string} prefix */
  invalidate(prefix) { throw new Error('ICatalogCache.invalidate — not implemented'); }

  /**
   * @param {string}            key
   * @param {() => Promise<any>} factoryFn
   * @param {{ ttl?: number, tags?: string[], version?: string | null, staleWhileRevalidate?: boolean }} [options]
   * @returns {Promise<any>}
   */
  async getOrSet(key, factoryFn, options) { throw new Error('ICatalogCache.getOrSet — not implemented'); }

  /**
   * @param {string}                        key
   * @param {(value: any | null) => void}   callback
   * @returns {() => void}
   */
  subscribe(key, callback) { throw new Error('ICatalogCache.subscribe — not implemented'); }
}
