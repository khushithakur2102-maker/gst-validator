/**
 * Async queue-based rate limiter.
 * Ensures a minimum delay between consecutive API calls to avoid rate-limit bans.
 * @module rateLimiter
 */

const config = require('../config');

/**
 * Creates a rate-limited executor that ensures `delayMs` milliseconds
 * between the START of consecutive task executions.
 * @param {number} [delayMs] — minimum gap between calls (default from config)
 * @returns {{ enqueue: (fn: () => Promise<T>) => Promise<T> }}
 */
function createRateLimiter(delayMs = config.apiDelayMs) {
  const queue = [];
  let running = false;

  /**
   * Waits for the specified number of milliseconds.
   * @param {number} ms
   * @returns {Promise<void>}
   */
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Processes queued tasks one at a time with a delay between each.
   */
  async function processQueue() {
    if (running) return;
    running = true;

    while (queue.length > 0) {
      const { fn, resolve, reject } = queue.shift();
      try {
        const result = await fn();
        resolve(result);
      } catch (err) {
        reject(err);
      }
      if (queue.length > 0) {
        await sleep(delayMs);
      }
    }

    running = false;
  }

  /**
   * Enqueue an async function for rate-limited execution.
   * @template T
   * @param {() => Promise<T>} fn — the async work to perform
   * @returns {Promise<T>}
   */
  function enqueue(fn) {
    return new Promise((resolve, reject) => {
      queue.push({ fn, resolve, reject });
      processQueue();
    });
  }

  return { enqueue };
}

module.exports = createRateLimiter;
