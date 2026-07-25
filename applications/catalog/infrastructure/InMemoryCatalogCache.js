import { ICatalogCache } from '../CatalogPipeline/ICatalogCache.js';

/** Default TTL: 5 minutes */
const DEFAULT_TTL = 5 * 60 * 1000;

/**
 * @typedef {{
 *   value:     any,
 *   createdAt: number,
 *   ttl:       number,
 *   tags:      string[],
 *   version:   string | null,
 * }} CacheEntry
 */

/**
 * InMemoryCacheProvider — Map-based implementation of ICatalogCache.
 *
 * App-specific adapter implementing application port.
 *
 * Features:
 *   - O(1) get / set / has / delete
 *   - TTL expiration (lazy on get, periodic cleanup)
 *   - Prefix-based invalidation (supports context-scoped clearing)
 *   - stale-while-revalidate: serve stale value instantly, re-fetch in background
 *   - Reactive pub/sub: subscribers notified on set, delete, and SWR completion
 *   - Periodic cleanup timer to prevent unbounded memory growth
 */
export class InMemoryCacheProvider extends ICatalogCache {
  /** @type {Map<string, CacheEntry>} */
  #store = new Map();

  /** @type {Map<string, Set<(value: any) => void>>} */
  #subscribers = new Map();

  /** @type {ReturnType<typeof setInterval> | null} */
  #cleanupTimer = null;

  /**
   * @param {{ cleanupIntervalMs?: number }} [options]
   */
  constructor({ cleanupIntervalMs = 60_000 } = {}) {
    super();
    this.#cleanupTimer = setInterval(() => this.#cleanup(), cleanupIntervalMs);
  }

  // ── Core API ───────────────────────────────────────────────────────────────

  get(key) {
    const entry = this.#store.get(key);
    if (!entry) return null;
    if (this.#isExpired(entry)) return null;
    return entry.value;
  }

  set(key, value, { ttl = DEFAULT_TTL, tags = [], version = null } = {}) {
    this.#store.set(key, { value, createdAt: Date.now(), ttl, tags, version });
    this.#notify(key, value);
  }

  has(key) {
    const entry = this.#store.get(key);
    return !!entry && !this.#isExpired(entry);
  }

  delete(key) {
    this.#store.delete(key);
    this.#notify(key, null);
  }

  invalidate(prefix) {
    for (const key of this.#store.keys()) {
      if (key.startsWith(prefix)) {
        this.#store.delete(key);
        this.#notify(key, null);
      }
    }
  }

  // ── Advanced API ───────────────────────────────────────────────────────────

  async getOrSet(key, factoryFn, options = {}) {
    const { ttl = DEFAULT_TTL, tags = [], version = null, staleWhileRevalidate = false } = options;

    const entry = this.#store.get(key);

    if (entry) {
      if (!this.#isExpired(entry)) return entry.value;

      if (staleWhileRevalidate) {
        this.#revalidateInBackground(key, factoryFn, { ttl, tags, version });
        return entry.value;
      }
    }

    const value = await factoryFn();
    this.set(key, value, { ttl, tags, version });
    return value;
  }

  subscribe(key, callback) {
    if (!this.#subscribers.has(key)) this.#subscribers.set(key, new Set());
    this.#subscribers.get(key).add(callback);
    return () => this.#subscribers.get(key)?.delete(callback);
  }

  // ── Diagnostics / lifecycle ────────────────────────────────────────────────

  get size() { return this.#store.size; }

  destroy() {
    if (this.#cleanupTimer !== null) {
      clearInterval(this.#cleanupTimer);
      this.#cleanupTimer = null;
    }
  }

  // ── Private ────────────────────────────────────────────────────────────────

  /** @param {CacheEntry} entry */
  #isExpired(entry) {
    return entry.ttl > 0 && Date.now() - entry.createdAt > entry.ttl;
  }

  async #revalidateInBackground(key, factoryFn, options) {
    try {
      const value = await factoryFn();
      this.set(key, value, options);
    } catch (err) {
      console.warn('[InMemoryCacheProvider] Background revalidation failed:', key, err);
    }
  }

  #notify(key, value) {
    this.#subscribers.get(key)?.forEach(cb => {
      try { cb(value); } catch (err) {
        console.error('[InMemoryCacheProvider] Subscriber threw for key:', key, err);
      }
    });
  }

  #cleanup() {
    for (const [key, entry] of this.#store) {
      if (this.#isExpired(entry)) this.#store.delete(key);
    }
  }
}
