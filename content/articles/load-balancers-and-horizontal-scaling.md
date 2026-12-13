---
internalName: "020"
title: "Load Balancers and Horizontal Scaling"
description: "See how load balancers distribute traffic and why stateless services make scaling easier."
pubDate: "October 29 2026"
tags: ["System Design", "Networking", "Beginner"]
---

One server eventually reaches a limit: CPU, memory, connections, or the risk of a single failure. Horizontal scaling adds multiple application instances. A load balancer sits in front of them and decides where each request goes.

## What a Load Balancer Does

It accepts traffic and routes requests to eligible targets. Health checks help remove unhealthy targets from future routing. Detection takes time, and requests already in flight need an explicit retry or failure policy.

For three healthy targets A, B, and C with free slots, round robin sends the first four requests to A, B, C, and A. It walks the same order while skipping any full or unavailable target. Weighted round robin gives higher-weight targets a greater share. With weights 2 and 1, the first target receives roughly two of every three requests when both stay eligible. Least connections picks the eligible target with the fewest active connections. The Playground uses active requests as its proxy. See [NGINX's load-balancing guide](https://nginx.org/en/docs/http/load_balancing.html) for these strategies in a real server.

In the simulator, one healthy server with one active slot and one queue slot can admit two simultaneous requests. The first starts, the second queues, and a third is dropped. If a server fails, the model tries to route its unfinished work again. It drops work that no eligible server can admit. Health and completions are processed at 100 ms tick boundaries, so timing is approximate.

## Keep Services Stateless

Scaling works best when any instance can handle any request. Session data stored only in one server's memory ties a user to that server. Moving sessions to a shared store or using signed tokens makes instances interchangeable and easier to replace.

Horizontal scaling does not solve every problem. Databases, shared files, and external dependencies can still become bottlenecks. Health checks, observability, and capacity testing reveal whether adding instances actually improves the system.
