---
internalName: "019"
title: "Caching"
description: "How applications reuse data, reduce repeated work, and manage the tradeoff between speed and freshness."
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

<CachingLessonIllustration />

A **hit** means the requested key has a copy in the cache. A **miss** means the application must get the value elsewhere. Repeated reads benefit most. If almost every request is for a different product, the cache can add a lookup without saving much database work.

## Caching Strategies

Read strategies differ in who handles a miss. Write strategies differ in when the cache and database are updated. You can combine a read strategy and a write strategy with any eviction policy, which decides what to remove when the cache fills up.

<CachingLessonExample example="read-path" />

<CachingLessonExample example="strategy-check" />

<span id="a-common-pattern" className="prose-heading"></span>

### Cache-Aside Reads

With cache-aside, the app checks the cache first. On a miss, the app reads the database, stores the result in the cache, and returns it. On a hit, the app returns the cached copy. The app coordinates both lookups and sends the response to the shopper. The backend application can query the database directly because it already has a database connection and permission to read the product record. The shopper only talks to the app. The cache holds copies and does not need its own database connection.

With **read-through**, the app asks a caching service or library for the value. On a miss, that layer calls a configured database loader, stores the result, and returns it to the app. The difference is who handles the miss. The Cache-aside and Read-through tabs show who owns that step.

<span id="request-and-response-paths" className="prose-heading"></span>

A repeat read can hit the cache in either strategy and avoid the database. When the app bypasses the cache entirely, it reads the database without filling the cache.

### Write Strategies

Reads and writes can use different caching strategies. With **write-through**, an update reaches both the cache and the database before the write is acknowledged. That adds work to the write but keeps the newly written value available to readers on that path. With **write-behind**, the caching layer accepts the update first and writes it to the database later. That can reduce the initial wait, but the database can lag and pending writes can be lost if the queue is not durable.

## Cache Performance

**Hit rate** measures how often requests can be served by the cache. **Mean latency** measures how long a request takes on average. Both formulas require at least one request. Multiply the hit-rate fraction by 100 to express it as a percentage. The latency formula assumes a fixed total cost for each hit and each miss. When those costs vary, sum the measured request times and divide by the number of requests.

<CachingFormulas />

<LessonWorkedExample number="1" title="Calculating hit rate and latency">

A cache receives four requests. One is a hit taking 5 ms, and three are misses taking 80 ms each, including lookup time. Calculate the hit rate and mean latency.

<LessonSolution>

<math display="block" aria-label="One hit divided by four requests equals 0.25, or 25 percent">
  <mi>r</mi><mo>=</mo><mfrac><mn>1</mn><mrow><mn>1</mn><mo>+</mo><mn>3</mn></mrow></mfrac><mo>=</mo><mn>0.25</mn><mo>=</mo><mn>25</mn><mo>%</mo>
</math>

<math display="block" aria-label="One times 5 plus three times 80, divided by four, equals 61.25 milliseconds">
  <mi>L</mi><mo>=</mo><mfrac><mrow><mn>1</mn><mo>×</mo><mn>5</mn><mo>+</mo><mn>3</mn><mo>×</mo><mn>80</mn></mrow><mn>4</mn></mfrac><mo>=</mo><mn>61.25</mn><mtext> ms</mtext>
</math>

The cache-aside workload makes three database reads instead of four, lowering mean latency from 80 ms to 61.25 ms.

</LessonSolution>

</LessonWorkedExample>

Track hit rate with latency, database reads, and evictions. A high hit rate can still hide slow misses, and storing more copies takes memory.

## Cache Eviction Policies

A cache has limited space. When it is full, an **eviction policy** determines which stored entry to remove. First in, first out (FIFO) uses insertion order. Least recently used (LRU) uses the time of the last access. Least frequently used (LFU) counts accesses. Random chooses a stored entry at random.

### Least recently used (LRU)

A hit makes an entry the most recently used (MRU). When a new item needs space, LRU removes the entry whose last access was longest ago.

<LessonWorkedExample number="2" title="Choosing an entry to evict">

A cache holds two keys. Starting empty, request **A, B, A**, then **C**. Which key is evicted?

<LessonSolution>

<CachingEvictionSteps />

The third request makes A most recent. When C arrives, B is evicted.

</LessonSolution>

</LessonWorkedExample>

<LessonActivity>
  <LruGetExercise />
</LessonActivity>

<CachingSimulatorPreview />

### Cache Capacity and Eviction

**Capacity** is how much the cache can hold. Here each key occupies one slot. When a miss inserts into a full cache, **eviction** removes a stored copy to make room. The original record stays in the database. The entry chosen for removal is called the **victim**. The eviction policy decides which entry becomes the victim.

### Eviction rules

- **FIFO (first in, first out)** evicts the oldest insertion. It is simple to maintain and can evict a frequently requested item just because it arrived first.
- **LRU (least recently used)** evicts the entry with the oldest last access. A cache hit refreshes that entry's position. This favors active items, but a long scan of one-time keys can displace useful entries.
- **LFU (least frequently used)** evicts the entry with the fewest accesses while resident. In this simulator, a tie evicts the least recently used of the tied entries. LFU can retain repeatedly used records through a short scan, but old popularity can outlast a change in demand.
- **Random** chooses one of the entries currently in the cache at random. It avoids tracking recency or frequency for eviction, but it may evict a valuable entry. This simulator uses a fixed **seed**, the starting number for its random generator. Resetting and replaying the same requests reproduces the same choices.

<span id="exact-lru-worked-examples" className="prose-heading"></span>
<span id="recency-and-eviction" className="prose-heading"></span>

<details>
<summary>Step through the LRU example</summary>

Entries take equal space, every miss inserts, requests run one at a time, and entries never expire in this model.

<CachingLessonExample example="lru" />

</details>

<span id="one-request-sequence-four-policies" className="prose-heading"></span>

<LessonWorkedExample number="3" title="Comparing four eviction policies">

Start empty with two slots. Request **A, B, A, A, B**, then request **C**. Before C arrives, A was inserted first and accessed three times. B was accessed twice and was used most recently. C misses under every policy.

<CachingLessonExample example="policies" />

On a hit, increment the access count and record the latest request. On a miss with no free slot, remove the victim before inserting the new key with an access count of one.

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

## Formula Review

<CachingFormulas review />

## Sources

- [AWS — Caching strategies](https://docs.aws.amazon.com/pdfs/whitepapers/latest/reactive-systems-on-aws/reactive-systems-on-aws.pdf#page=18) compares who reads or writes the backing store under each strategy.
- [Microsoft Azure Architecture Center — Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) covers read paths, expiration, and invalidation.
- [Redis documentation — Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) describes eviction policies. Redis uses an approximation of the exact LRU rule taught here.
- [Cornell CS 3410 — Caches](https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html) explains random, FIFO, and LRU replacement.
