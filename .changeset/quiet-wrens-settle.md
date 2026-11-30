---
"@colibri-social/appview": patch
"@colibri-social/identity": patch
"@colibri-social/space": patch
---

Fixes a new Space answering `CommunityNotFound` for about a second after `community.create` or `community.adopt` returns. Both now wait up to 5 seconds until the Space and its creator's membership are readable before they respond. Clients that loaded the Space's members right after creating it kept showing "Members didn't load" until a reload.

Fixes the polyfill refusing `social.colibri.beta.actor.remoteSpace` records. Accounts whose data the AppView hosts can now record the Spaces they joined in their preferences space.

Fixes a polyfill migration failing with `VerificationFailed` after the account's server started publishing its `#atproto_kem` key. `kemKeyFor` fetches the DID document again when the cached one has no KEM key.

Fixes space credentials for an account that moved to another server. When the server from the cached DID document refuses `authorizeSpaceSync`, the AppView resolves the account's current server and asks that one. Until the cache expired, `grantSpaceAccess` failed with `UpstreamFailure` and a migrated account's data stayed hosted by the AppView.
