---
"@colibri-social/lexicons": minor
"@colibri-social/appview-db": patch
"@colibri-social/community": patch
"@colibri-social/appview": patch
---

Invitations accept an optional `skipApproval` flag. Redeeming an invitation with the flag admits the user directly, even when the community requires approval to join. `createInvitation` needs the `approval.manage` permission to set it, and `invitationView` returns it.
