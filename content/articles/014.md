---
internalName: "014"
title: "APIs Explained: Requests, Responses, and REST"
description: "A beginner-friendly guide to how software communicates through HTTP APIs and JSON."
pubDate: "September 05 2026"
tags: ["API", "Web", "Beginner"]
---

An API is an agreement that lets programs communicate. A weather app does not need to know how a forecasting company stores data; it sends a request using the published interface and receives a predictable response.

## The Request and Response

An HTTP request has a URL, method, headers, and sometimes a body. `GET /api/posts?tag=aws` asks to read posts, while a `POST` can send data to create one. Many APIs use JSON because it represents objects and lists clearly:

```json
{ "id": 42, "title": "Caching", "published": true }
```

## REST as a Convention

REST often models things as resources: `GET /posts/42` reads one post, `POST /posts` creates one, `PATCH /posts/42` updates it, and `DELETE /posts/42` removes it. The useful part is predictability, not rigidly following a naming rule.

Status codes communicate outcomes. `201` means a resource was created, `400` means the request was invalid, `401` means sign-in is required, `403` means access is denied, and `500` signals a server failure. Clear errors and stable response shapes make an API easier to use and debug.
