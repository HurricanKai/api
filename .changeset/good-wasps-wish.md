---
"@colibri-social/appview": patch
---

Fixes requests for a Space whose PDS is gone failing with `UpstreamFailure`. When the Space's PDS answers with a 4xx error or can't be reached, the AppView treats the Space as having no other managing AppView, caches that for a minute, and serves the request itself.
