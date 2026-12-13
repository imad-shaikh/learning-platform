---
internalName: "019"
title: "Caching in System Design: When and Why It Helps"
description: "Learn what caches store, the tradeoffs they introduce, and common invalidation strategies."
pubDate: "October 20 2026"
tags: ["Caching", "System Design", "Beginner"]
---

A cache keeps a fast copy of data that would otherwise be expensive to calculate or fetch. It can reduce database load and improve response time, but it trades simplicity for the risk of serving stale data.

## A Common Pattern

With cache-aside, an application checks the cache first. On a miss, it reads the database, caches the result, and returns it. The cached copy can have a time-to-live. A product detail page is a good candidate when many people read it and updates are relatively rare. See Microsoft's [Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) for the read and update paths.

Try requests A, B, A, C with room for two keys. A and B miss and fill the cache. The next A hits and becomes the most recently used key. C misses and evicts B, the least recently used (LRU) key. The hit rate is 1 in 4 (25%). At 5 ms per hit and 80 ms per miss, the modeled mean is (5 + 3 × 80) ÷ 4 = 61.25 ms. Compare that with four direct 80 ms reads under the same workload.

## Freshness Is the Hard Part

When source data changes, the cached copy may need deletion, replacement, or a short expiration. Cache invalidation is difficult because every write path must be considered. A short TTL limits how long a stale copy can linger, at the cost of more misses. Invalidation can refresh data sooner when every relevant write is handled. The Playground example models capacity and recency. It keeps source values fixed and has no expiration.

Cache only after measuring a real bottleneck. Track hit rate, eviction rate, latency, and errors. A cache should make a known workload better—not become another system the application depends on without a fallback.
