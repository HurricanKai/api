---
"@colibri-social/appview": patch
"@colibri-social/community": patch
---

Messages migrated from legacy communities no longer break `channel.listSummaries`. Community migration writes role and channel mentions as record keys, and message views reduce stored legacy role URIs to their key. When the default community doesn't exist, the AppView logs `defaultCommunity.missing` once and checks again every 10 minutes. A failed join for one user is retried after 5 minutes instead of on every request.
