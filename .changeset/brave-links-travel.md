---
"@colibri-social/lexicons": minor
"@colibri-social/appview": patch
---

Adds `embeds` to `social.colibri.beta.channel.defs#forwardView`. The AppView resolves link previews for the links in a forwarded message's copied body, and republishes the message once a slow preview loads, the same way it does for the message's own links.
