---
"@colibri-social/appview": patch
"@colibri-social/appview-db": patch
---

The AppView joins every user to the Space set in `DEFAULT_COMMUNITY_DID` on their first signed-in request, whichever client they use and however they created their profile. A user who leaves that Space stays out.
