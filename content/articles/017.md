---
internalName: "017"
title: "Authentication vs. Authorization: A Practical Guide"
description: "Learn the difference between proving identity and checking permissions in an application."
pubDate: "October 06 2026"
tags: ["Security", "Web", "Beginner"]
---

Authentication answers “who are you?” Authorization answers “what are you allowed to do?” They are related, but treating them as the same step causes security bugs.

## Proving Identity

Authentication can use a password, a passkey, a one-time code, or a trusted identity provider. After a successful sign-in, an application commonly creates a session or issues a token. The server must validate that credential on later requests rather than trusting an identifier sent by the browser.

## Checking Access

Authorization happens after identity is known. A signed-in user may read their own invoice but not another customer's invoice. Roles can help, but ownership and context often matter too. A route should check permission on the server for every protected action, not merely hide a button in the interface.

Use least privilege, expire or rotate credentials appropriately, and log important access decisions. `401 Unauthorized` usually means authentication is missing or invalid; `403 Forbidden` means identity is known but the action is not permitted.
