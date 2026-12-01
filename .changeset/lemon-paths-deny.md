---
"@colibri-social/community": patch
"@colibri-social/migrate": patch
---

Fixes a migrated community disappearing when its legacy icon was larger than 1 MB. The migration now leaves out an icon or banner over the size limit and reports a warning, and `colibri-migrate --only <step>` reruns a single migration step for a community.
