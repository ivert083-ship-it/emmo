# Secret Scan and Rotation Procedure

The repository runs Gitleaks against the complete Git history using a full-depth checkout. A clean scan is evidence only for the scanned commit and reachable history at that time; it does not prove a secret was never exposed elsewhere.

## If Gitleaks reports a finding

1. Treat the credential as compromised immediately. Do not paste it into issues, chat, logs or screenshots.
2. Identify the provider and credential type from the redacted finding.
3. Revoke or rotate the credential in its provider console.
4. Update the corresponding hosting environment variables in Vercel, Netlify and/or Render.
5. Redeploy every affected environment.
6. Re-run the provider connection test without printing the credential.
7. If the credential is in Git history, coordinate a repository history rewrite using `git filter-repo`, force-update affected refs only after a maintainer-approved freeze, and ask collaborators to re-clone. A history rewrite does not replace rotation.

## Owner history-rewrite outline

Run from a fresh mirror clone after rotating the exposed credential:

```bash
git clone --mirror https://github.com/ivert083-ship-it/emmo.git emmo-secret-cleanup.git
cd emmo-secret-cleanup.git
git filter-repo --replace-text ../redacted-replacements.txt
git push --force --mirror
```

The replacement file must contain only the exact old secret value and a non-secret replacement marker, and must never be committed. Review the affected refs and coordinate the rewrite before executing the force push. GitHub may retain cached views or forks; contact GitHub Support if removal from cached views is required.

Do not perform a history rewrite until all affected credentials have been rotated and the repository owner has approved the maintenance window.


## Full-history scan and reviewed false positives

The workflow fetches all branch/tag refs and runs pinned Gitleaks 8.30.1 with `gitleaks git --log-opts="--all"`. This scans reachable commit history across fetched refs, not just the pull request's new commits.

The first complete-history run identified seven generic-api-key matches. Manual source inspection confirmed they are non-secret identifiers only: Painting Studio local-storage migration keys, a test's references to `process.env.GEMINI_API_KEY` / `GEMINI_API_KEY_BACKUP`, the Guriya favourites storage key, and the arcade achievements storage key. The path-constrained exceptions live in `.gitleaks.toml`; they do not disable the generic-api-key rule or exempt entire files. Re-run the complete-history scan after this allowlist change. Any finding outside these exact path-and-pattern pairs remains a release blocker.
