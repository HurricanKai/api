---
"@colibri-social/appview": patch
---

`colibri-admin rollout now` takes over a rollout that's already running. The node being drained gets the new grace, counted from now, and so does every node after it. The order also clears a pause, so the rollout continues after the current node.
