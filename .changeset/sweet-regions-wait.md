---
"@colibri-social/appview": patch
---

The main node no longer gets stuck in read-only after it takes the main role back while writes are held. It sends held writes to itself over loopback, and `colibri_process_memory_bytes` reports each node's resident memory and V8 heap.
