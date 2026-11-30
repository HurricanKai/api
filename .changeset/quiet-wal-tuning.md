---
"@colibri-social/appview": patch
---

Tune Postgres on every node, and keep its settings current through rollouts.

- `replica-entrypoint.sh` gives `shared_buffers` a quarter of the host's memory, capped at 8 GB, and `effective_cache_size` half of it. `SHARED_BUFFERS` and `EFFECTIVE_CACHE_SIZE` override both.
- WAL is compressed with zstd, checkpoints run every 15 minutes (`CHECKPOINT_TIMEOUT`), and `max_wal_size` is 4 GB (`MAX_WAL_SIZE`). This cuts the WAL that replicas download and replay.
- `pg_stat_statements` is preloaded. Run `CREATE EXTENSION IF NOT EXISTS pg_stat_statements` once on the primary to query it.
- A rollout copies `replica-entrypoint.sh` from the new image to each node that runs Postgres. When the file changed, it recreates Postgres before it restarts the AppView. The main node skips the restart after it hands the main role to another node, because rejoining as a replica rebuilds its Postgres anyway.
