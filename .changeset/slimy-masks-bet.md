---
"@colibri-social/appview": patch
---

Calls forwarded to another AppView no longer pass on the upstream `content-encoding` header. The forwarder receives the body already decoded, so browsers such as Firefox rejected these replies with `NS_ERROR_INVALID_CONTENT_ENCODING`.
