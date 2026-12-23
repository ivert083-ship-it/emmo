# Secret scanning and response

The repository runs Gitleaks against the complete fetched Git history. A clean scan is evidence only for the commit and refs that were actually scanned; it is not proof that a credential was never exposed in another repository, fork, log, or screenshot.

## If a finding appears

1. Treat the credential as compromised. Do not paste it into issues, chat, logs, or screenshots.
2. Identify the provider and credential type from the redacted finding.
3. Revoke or rotate it in the provider console immediately.
4. Update affected hosting environment variables without putting the value in Git.
5. Redeploy the affected environments and verify connectivity without printing the credential.
6. If the secret exists in Git history, coordinate a maintainer-approved history rewrite only after rotating the credential. Inform collaborators and require fresh clones after the rewrite.

A history rewrite does not replace credential rotation. GitHub may retain cached views or forks after a rewrite; use GitHub's support process for cached content when necessary.

## Current workflow behavior

The workflow uses a full-depth checkout, fetches tags and refs, and runs a pinned Gitleaks release against commits reachable from the fetched refs. Path-specific allowlists in `.gitleaks.toml` must remain narrow and documented. Review every finding; never add a broad file-level or directory-level exemption to suppress a scan.
