# PatchGuard

Verifies security flaws in AI-generated Node.js code by attacking it in a Docker sandbox, then fixes confirmed flaws and re-attacks the patch.

Pipeline: Semgrep + LLM detection → LLM test plan → sandbox attack → verdict (Confirmed / False Alarm / Unverified) → LLM fix → re-attack.

Status: SQL injection and XSS working. Command injection, dashboard and zip upload in progress.

Note: the repository was created after the first working version was built, so the first commit is large.