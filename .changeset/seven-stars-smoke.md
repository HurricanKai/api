---
"@colibri-social/appview": patch
"@colibri-social/appview-db": patch
---

Fixes the AppView crashing when Postgres closes an idle pooled connection, for example during a database restart or failover. The pool now drops the connection and logs `database.idleClientLost`.
