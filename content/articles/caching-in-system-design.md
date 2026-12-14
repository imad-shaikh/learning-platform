---
internalName: "019"
title: "Caching"
description: "Trace least recently used eviction, calculate hit rate and mean latency, and explain why a cache hit can serve stale data."
pubDate: "October 20 2026"
tags: ["Caching", "System Design", "Beginner"]
sources:
  - "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
  - "https://redis.io/docs/latest/develop/reference/eviction/"
  - "https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html"
---

## What Is a Cache?

An online shop reads the same product record from its database every time someone opens the product page. A cache keeps a temporary copy close to the application, usually in faster storage such as memory. The database remains the source of truth. A **key**, such as a product ID, identifies the saved value.

A **hit** means the requested key has a copy in the cache. A **miss** means the application must get the value elsewhere. Repeated reads benefit most. If almost every request is for a different product, the cache can add a lookup without saving much database work.

<span id="a-common-pattern" className="prose-heading"></span>

## Cache-Aside Reads

With cache-aside, the app checks the cache first. On a miss, the app reads the database, stores the result in the cache, and returns it. On a hit, the app returns the cached copy. The app coordinates both lookups and sends the response to the shopper.

### Request and response paths

Step through a direct database read, a first lookup in an empty cache, and a repeat lookup. In this model a hit costs **5 ms** and a miss costs **80 ms total**, including the lookup. A direct database read also costs **80 ms**.

<CachingLessonExample example="read-path" />

## Cache Performance

**Hit rate** is hits divided by total requests. **Mean latency** is total request time divided by total requests. With one hit and three misses, hit rate is 1 ÷ 4 = 25% and mean latency is (5 + 3 × 80) ÷ 4 = 61.25 ms. This workload makes three database reads instead of four.

Track hit rate with latency, database reads, and evictions. A high hit rate can still hide slow misses, and storing more copies takes memory.

## Cache Capacity and Eviction

**Capacity** is how much the cache can hold. Here each key occupies one slot. When a miss inserts into a full cache, **eviction** removes a stored copy to make room. The original record stays in the database. The choice of which entry to remove is the eviction policy.

## Cache Eviction Policies

- **FIFO (first in, first out)** evicts the oldest insertion. It is simple to maintain and can evict a frequently requested item just because it arrived first.
- **LRU (least recently used)** evicts the entry with the oldest last access. A cache hit refreshes that entry's position. This favors active items, but a long scan of one-time keys can displace useful entries.
- **LFU (least frequently used)** evicts the entry with the fewest accesses while resident. In this simulator, a tie evicts the least recently used of the tied entries. LFU can retain repeatedly used records through a short scan, but old popularity can outlast a change in demand.
- **Random** picks uniformly among the resident entries. It avoids tracking recency or frequency for eviction, but it may evict a valuable entry. This simulator uses a fixed seed so resetting and replaying the same requests reproduces the same choices.

### One request sequence, four policies

Start empty with two slots. Request **A, B, A, A, B**, then request **C**. Before C arrives, A was inserted first and accessed three times. B was accessed twice and was used most recently. C misses under every policy.

| Policy | Evicts on C | Why |
| --- | --- | --- |
| FIFO | A | A was inserted before B. |
| Exact LRU | A | B was the last key accessed. |
| LFU | B | B has two accesses and A has three. |
| Random | B for seed 1 | Either entry is eligible. This run makes a reproducible draw. |

<details>
<summary>Eviction pseudocode</summary>

On a hit, increment access count and record the current access time. On a full-cache miss, pick one victim and remove it before inserting the new key with access count one.

```text
FIFO:   victim = entry with oldest insertion time
LRU:    victim = entry with oldest last-access time
LFU:    victim = entry with smallest (access count, last-access time)
Random: victim = entry at floor(next seeded draw * number of entries)
```

</details>

<CachingSimulatorPreview />

## Exact LRU Worked Examples

### Recency and eviction

Start with an empty cache that holds two keys. Entries take equal space, every miss inserts, requests run one at a time, and entries never expire in this model. The cache order always starts with the most recently used key.

<CachingLessonExample example="lru" />

### Capacity and repeated requests

Can one more slot save a database read? Start both caches empty and use the same costs and request order.

<CachingLessonExample example="capacity" />


<span id="freshness-is-the-hard-part" className="prose-heading"></span>

## Cache Freshness

**Eviction** makes room when the cache is full. **Staleness** happens when a cached copy still exists after the source value changes. An entry can be both recently used and stale.

A cache trades faster reads for extra memory and the possibility of stale values. For time-sensitive data, decide how long an out-of-date copy is acceptable before caching it.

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
