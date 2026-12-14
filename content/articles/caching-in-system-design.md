---
internalName: "019"
title: "Caching in System Design: When and Why It Helps"
description: "Trace least recently used eviction, calculate hit rate and mean latency, and explain why a cache hit can serve stale data."
pubDate: "October 20 2026"
tags: ["Caching", "System Design", "Beginner"]
sources:
  - "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
  - "https://redis.io/docs/latest/develop/reference/eviction/"
  - "https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html"
---

An online shop looks up the same product on every visit to its product page. If the app keeps a copy in a cache, repeat visits can skip the database. By the end of this lesson, you’ll be able to trace exact least recently used (LRU) eviction, calculate hit rate and mean request latency, and explain how a cache hit can return stale data. You’ll use keys, database lookups, and arithmetic averages.

## A Common Pattern

With **cache-aside**, the app checks the cache first. On a **miss**, it reads the database, stores the result in the cache, and returns it. On a **hit**, it returns the cached copy without reading the database.

A full cache needs an eviction policy. **Exact LRU** removes the entry whose last access was earliest. Both a hit and a new insertion make that key the most recently used (MRU). More capacity can keep more of the active keys in memory and reduce misses, at the cost of more memory.

### Follow the read path

Follow the same product read with the cache bypassed, on the first lookup in an empty cache, and on a repeat lookup. The model charges **5 ms for a hit** and **80 ms total for a miss**. A direct database read also costs **80 ms**.

<CachingLessonExample example="read-path" />

### Trace exact LRU

When a full cache needs room, its eviction policy chooses an entry to remove.

- **FIFO** (first in, first out) removes the entry inserted earliest, even if it was just read.
- **LRU** (least recently used) removes the entry whose most recent access was longest ago.
- **LFU** (least frequently used) removes one of the entries with the fewest accesses.
- **Random** chooses an eligible entry at random.

The worked example and simulator use exact LRU.

Start with an empty cache that holds two keys. Entries take equal space, every miss inserts, requests run one at a time, and entries never expire in this model. The cache order always starts with the most recently used key.

<CachingLessonExample example="lru" />

### Compare two capacities

Can one more slot save a database read? Start both caches empty and use the same costs and request order.

<CachingLessonExample example="capacity" />

<CachingSimulatorPreview />

## Freshness Is the Hard Part

**Eviction** makes room when the cache is full. **Staleness** happens when a cached copy still exists after the source value changes. An entry can be both recently used and stale.

Alongside hit rate, measure latency, evictions, and database reads. Those measurements show whether the cache improves the workload and what it costs to operate.

### Predict the displayed price

The shop cached a price of **$20**. The database price is now **$25**. The app has neither expired nor invalidated the cached entry.

<CachingLessonExample example="freshness" />

A **TTL** (time to live) sets when a cached copy expires. A shorter TTL gives stale copies less time to linger and can cause more misses. **Invalidation** removes an affected entry after a source update so a later read can fetch and cache the new value. Every relevant write path needs to be accounted for. The simulator focuses on capacity and recency and keeps source values fixed.

<LessonActivity>

## Activity: Trace a new sequence

Starting from an empty cache with capacity **2**, trace **X, Y, Z, Y, X** on your own. Hits cost **5 ms** and misses cost **80 ms total**. Use exact LRU and the same assumptions as before.

<CachingLessonExample example="independent" />

</LessonActivity>

## Sources

- [Microsoft Azure Architecture Center — Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) covers read paths, expiration, and invalidation.
- [Redis documentation — Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) describes eviction policies. Redis uses an approximation of the exact LRU rule taught here.
- [Cornell CS 3410 — Caches](https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html) explains random, FIFO, and LRU replacement.
