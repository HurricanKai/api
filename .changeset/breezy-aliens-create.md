---
"@colibri-social/bridge-core": patch
"@colibri-social/appview": patch
---

A bridge added to a Space by its handle or DID now picks up that registration and relays messages. The AppView also resolves the handle of a bridge whose DID document has no PDS, so admin views and `com.atproto.identity.resolveDid` show it.
