---
"@colibri-social/appview": patch
---

A large emoji pack no longer runs the main node out of memory. The AppView sends one catalog and library update per owner once a burst of emoji commits settles, at most 15 seconds after the first one.
