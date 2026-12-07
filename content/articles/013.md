---
internalName: "013"
title: "How the Web Works: DNS, HTTP, and Browsers"
description: "Follow a page load from a domain name to a secure response and a rendered screen."
pubDate: "August 29 2026"
tags: ["Web", "Networking", "Beginner"]
---

Loading a web page is a chain of small systems cooperating quickly. When you enter a URL, DNS first turns the readable domain name into an IP address. Browsers, operating systems, and DNS resolvers cache answers, which is why this lookup is often fast.

## Requesting a Page

The browser opens a connection and negotiates TLS for HTTPS. It then sends an HTTP request such as `GET /blog`. The request contains a method, path, and headers. The server replies with a status code, headers, and a body. A successful response is commonly `200`; a missing route is `404`.

## Rendering the Response

HTML gives the browser document structure. It then fetches referenced CSS, JavaScript, fonts, and images. CSS affects layout and paint, while JavaScript can add behavior or fetch more data. A slow page may be delayed by the network, slow server work, oversized assets, or too much work before the first render.

Knowing this path helps with debugging. Browser developer tools show the requests, timings, response headers, and errors instead of leaving “the website is slow” as a mystery.
