---
internalName: "020"
title: "Load Balancers and Horizontal Scaling"
description: "See how load balancers distribute traffic and why stateless services make scaling easier."
pubDate: "October 29 2026"
tags: ["System Design", "Networking", "Beginner"]
---

One server eventually reaches a limit: CPU, memory, connections, or the risk of a single failure. Horizontal scaling adds multiple application instances. A load balancer sits in front of them and decides where each request goes.

## What a Load Balancer Does

It accepts traffic, checks whether targets are healthy, and routes requests using rules or algorithms such as round robin. It can also terminate TLS, centralize routing, and remove unhealthy instances before users encounter them.

## Keep Services Stateless

Scaling works best when any instance can handle any request. Session data stored only in one server's memory ties a user to that server. Moving sessions to a shared store or using signed tokens makes instances interchangeable and easier to replace.

Horizontal scaling does not solve every problem. Databases, shared files, and external dependencies can still become bottlenecks. Health checks, observability, and capacity testing reveal whether adding instances actually improves the system.
