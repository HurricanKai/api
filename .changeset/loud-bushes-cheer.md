---
"@colibri-social/appview": patch
---

Fixes signing in to a host account when creating a Space. The OAuth client metadata now uses the AppView URL as `client_uri`, so PDSes accept it.
