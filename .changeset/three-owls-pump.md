---
"@colibri-social/appview": patch
---

Fixes the status page going stale while the node that hosts Uptime Kuma holds the main role. Deploying Uptime Kuma now opens its port to that node's own containers.
