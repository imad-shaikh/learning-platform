---
internalName: "019"
title: "Caching"
description: "How caches speed up repeated reads and what happens when they fill up or fall out of date."
pubDate: "October 20 2026"
tags: ["Caching", "System Design", "Beginner"]
sources:
  - "https://docs.aws.amazon.com/pdfs/whitepapers/latest/reactive-systems-on-aws/reactive-systems-on-aws.pdf#page=18"
  - "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
  - "https://redis.io/docs/latest/develop/reference/eviction/"
  - "https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html"
---

## What Is a Cache?

An online shop reads the same product record from its database every time someone opens the product page. A cache keeps a temporary copy close to the application, usually in faster storage such as memory. The database remains the source of truth. A **key**, such as a product ID, identifies the saved value.

A **hit** means the requested key has a copy in the cache. A **miss** means the application must get the value elsewhere. Repeated reads benefit most. If almost every request is for a different product, the cache can add a lookup without saving much database work.

<span id="a-common-pattern" className="prose-heading"></span>

## Cache-Aside Reads

With cache-aside, the app checks the cache first. On a miss, the app reads the database, stores the result in the cache, and returns it. On a hit, the app returns the cached copy. The app coordinates both lookups and sends the response to the shopper. The backend application can query the database directly because it already has a database connection and permission to read the product record. The shopper only talks to the app. The cache holds copies and does not need its own database connection.

With **read-through**, the app asks a caching service or library for the value. On a miss, that layer calls a configured database loader, stores the result, and returns it to the app. The difference is who handles the miss. The animation below shows cache-aside, where the app owns that step.

### Request and response paths

Step through a direct database read, a first lookup in an empty cache, and a repeat lookup. In this model a hit costs **5 ms** and a miss costs **80 ms total**, including the lookup. A direct database read also costs **80 ms**.

<CachingLessonExample example="read-path" />

## Write Strategies

Reads and writes can use different caching strategies. With **write-through**, an update reaches both the cache and the database before the write is acknowledged. That adds work to the write but keeps the newly written value available to readers on that path. With **write-behind**, the caching layer accepts the update first and writes it to the database later. That can reduce the initial wait, but the database can lag and pending writes can be lost if the queue is not durable.

A **caching strategy** governs how the application, cache, and database handle reads or writes. An **eviction policy** decides which temporary copy to remove when space is needed. A cache-aside application can use any of the eviction policies below.

## Cache Performance

**Hit rate** is the fraction of requests served by the cache. **Latency** is the time a request takes. Let *H* count hits and *M* count misses, with at least one request. Both counts are nonnegative integers.

<math display="block" aria-label="Hit rate equals H divided by H plus M">
  <mi>r</mi><mo>=</mo><mfrac><mi>H</mi><mrow><mi>H</mi><mo>+</mo><mi>M</mi></mrow></mfrac>
</math>

The ratio *r* has no unit and ranges from 0 to 1. Multiply by 100 to express it as a percentage.

Let *t*<sub>h</sub> and *t*<sub>m</sub> be the time per hit and per miss in milliseconds (ms). When all hits take the same time and all misses take the same time, the **mean latency** *L* is the total time spent on requests divided by the number of requests.

<math display="block" aria-label="Mean latency equals H times hit latency plus M times miss latency, divided by H plus M">
  <mi>L</mi><mo>=</mo><mfrac><mrow><mi>H</mi><msub><mi>t</mi><mi>h</mi></msub><mo>+</mo><mi>M</mi><msub><mi>t</mi><mi>m</mi></msub></mrow><mrow><mi>H</mi><mo>+</mo><mi>M</mi></mrow></mfrac>
</math>

A miss costs 80 ms **in total** in this model, including the cache lookup. If real request times vary, use the sum of the measured times instead of assuming fixed hit and miss costs.

<LessonWorkedExample title="Measuring four reads">

With one hit at 5 ms and three misses at 80 ms each:

- **Hit rate** is 1 ÷ (1 + 3) = 0.25, or **25%**.
- **Mean latency** is (1 × 5 ms + 3 × 80 ms) ÷ 4 = 245 ms ÷ 4 = **61.25 ms**.

The cache-aside workload makes three database reads instead of four.

</LessonWorkedExample>

Track hit rate with latency, database reads, and evictions. A high hit rate can still hide slow misses, and storing more copies takes memory.

## Cache Capacity and Eviction

**Capacity** is how much the cache can hold. Here each key occupies one slot. When a miss inserts into a full cache, **eviction** removes a stored copy to make room. The original record stays in the database. The entry chosen for removal is called the **victim**. The eviction policy decides which entry becomes the victim.

## Cache Eviction Policies

- **FIFO (first in, first out)** evicts the oldest insertion. It is simple to maintain and can evict a frequently requested item just because it arrived first.
- **LRU (least recently used)** evicts the entry with the oldest last access. A cache hit refreshes that entry's position. This favors active items, but a long scan of one-time keys can displace useful entries.
- **LFU (least frequently used)** evicts the entry with the fewest accesses while resident. In this simulator, a tie evicts the least recently used of the tied entries. LFU can retain repeatedly used records through a short scan, but old popularity can outlast a change in demand.
- **Random** chooses one of the entries currently in the cache at random. It avoids tracking recency or frequency for eviction, but it may evict a valuable entry. This simulator uses a fixed **seed**, the starting number for its random generator. Resetting and replaying the same requests reproduces the same choices.

### One request sequence, four policies

<LessonWorkedExample title="The same reads under four policies">

Start empty with two slots. Request **A, B, A, A, B**, then request **C**. Before C arrives, A was inserted first and accessed three times. B was accessed twice and was used most recently. C misses under every policy.

<CachingLessonExample example="policies" />

On a hit, increment the access count and record the latest request. On a miss with no free slot, remove the victim before inserting the new key with an access count of one.

</LessonWorkedExample>

<CachingSimulatorPreview />

## Exact LRU Worked Examples

### Recency and eviction

Start with an empty cache that holds two keys. Entries take equal space, every miss inserts, requests run one at a time, and entries never expire in this model. The cache order starts with the **most recently used (MRU)** key.

<LessonWorkedExample title="Tracing exact LRU">

<CachingLessonExample example="lru" />

</LessonWorkedExample>

### Capacity and repeated requests

Can one more slot save a database read? Start both caches empty and use the same costs and request order.

<CachingLessonExample example="capacity" />


<span id="freshness-is-the-hard-part" className="prose-heading"></span>

## Cache Freshness

**Eviction** makes room when the cache is full. **Staleness** happens when a cached copy still exists after the source value changes. An entry can be both recently used and stale.

A cache trades faster reads for extra memory and the possibility of stale values. For time-sensitive data, decide how long an out-of-date copy is acceptable before caching it.

### Predict the displayed price

The shop cached a price of **$20**. The database price is now **$25**. The cached copy is still present.

<CachingLessonExample example="freshness" />

A **TTL** (time to live) sets when a cached copy expires. A shorter TTL gives stale copies less time to linger and can cause more misses. **Invalidation** removes an affected entry after a source update so a later read can fetch and cache the new value. Every relevant write path needs to be accounted for. The simulator focuses on capacity and recency and keeps source values fixed.

<LessonActivity>

## Activity: Trace a new sequence

Starting from an empty cache with capacity **2**, trace **X, Y, Z, Y, X** on your own. Hits cost **5 ms** and misses cost **80 ms total**. Use exact LRU and the same assumptions as before.

<CachingLessonExample example="independent" />

</LessonActivity>

## Sources

- [AWS — Caching strategies](https://docs.aws.amazon.com/pdfs/whitepapers/latest/reactive-systems-on-aws/reactive-systems-on-aws.pdf#page=18) compares who reads or writes the backing store under each strategy.
- [Microsoft Azure Architecture Center — Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) covers read paths, expiration, and invalidation.
- [Redis documentation — Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) describes eviction policies. Redis uses an approximation of the exact LRU rule taught here.
- [Cornell CS 3410 — Caches](https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html) explains random, FIFO, and LRU replacement.
