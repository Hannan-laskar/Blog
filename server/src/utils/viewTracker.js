/**
 * Remembers who viewed which post recently, so a post's view count goes up
 * once per viewer per window, not on every page load or refetch.
 *
 * Kept in memory: it resets when the server restarts, and each server
 * process has its own (fine for a view counter, which needn't be exact).
 * Bounded: expired entries are dropped as it goes, and past `maxEntries`
 * the oldest are dropped first.
 */
export class ViewTracker {
  /**
   * @param {{ windowMs?: number, maxEntries?: number, now?: () => number }} [options]
   *   now: the clock, replaceable in tests
   */
  constructor({ windowMs = 30 * 60 * 1000, maxEntries = 50_000, now = Date.now } = {}) {
    this.windowMs = windowMs;
    this.maxEntries = maxEntries;
    this.now = now;
    // key -> time it expires. A Map keeps insertion order, oldest first.
    this.seen = new Map();
  }

  /**
   * Whether this view should be counted: true the first time `viewer` views
   * `postId` in the window (and records it), false for repeats within it.
   */
  shouldCount(postId, viewer) {
    const key = `${postId}:${viewer}`;
    const time = this.now();
    const expires = this.seen.get(key);
    if (expires !== undefined && expires > time) return false;

    // Re-insert, so the Map stays ordered by when entries expire
    this.seen.delete(key);
    this.seen.set(key, time + this.windowMs);
    this.prune(time);
    return true;
  }

  // Drops expired entries from the front (the oldest), then the oldest live
  // ones while over the size cap
  prune(time) {
    for (const [key, expires] of this.seen) {
      if (expires > time && this.seen.size <= this.maxEntries) break;
      this.seen.delete(key);
    }
  }
}

/** The tracker the API uses: one view per viewer per post every 30 minutes */
export const postViews = new ViewTracker();
