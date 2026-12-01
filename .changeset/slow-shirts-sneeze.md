---
"@colibri-social/appview": patch
---

Fixes a node staying read-only after it takes the main role back from the failover node. A write that was waiting to reach the old main node now goes through on the node itself, and the node leaves read-only mode.
