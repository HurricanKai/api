---
"@colibri-social/appview": patch
---

A message whose channel mention stores a full space reference no longer breaks `listMessages` for the whole channel. The mention is reduced to its channel key, and a mention that can't be read is dropped. `emoji.getCatalog` treats a PDS that answers 404 for an emoji collection as having no emoji in it, and a client that drops a request mid-upload is no longer reported as an error.
