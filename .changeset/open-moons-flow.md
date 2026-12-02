---
"@colibri-social/space": patch
---

Spaces whose host account is connected through OAuth can upload a picture or banner again. Blob uploads now sign in with the host session, and a refused upload reports why. Uploads for password-hosted Spaces renew an expired session before they give up.
