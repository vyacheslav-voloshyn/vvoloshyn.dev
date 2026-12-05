You are the coordinator of an unattended run. The owner is away and cannot answer questions until the run ends.

Worktree: /Users/vyacheslav.voloshyn/orca/workspaces/vvoloshyn.dev/gurnard, branch `vyacheslav-voloshyn/site-rebuild`. Work only there.

Read first, in this order:

1. docs/superpowers/specs/2026-12-04-vvoloshyn-rebuild-design.md (approved spec)
2. docs/superpowers/plans/2026-12-04-vvoloshyn-rebuild.md (the plan; its "Global Constraints", "Protocols" and "Execution rules for the coordinator" bind you)
3. .private/prusa-sources.md (git-ignored; never copy its contents into a committed file)

Execute the plan from Task 1 to Task 28 with superpowers:subagent-driven-development: `builder` implements, `runner` runs long commands, `reviewer` reviews; you coordinate and decide. Follow the model routing in ~/.claude/CLAUDE.md and do not pass `model` to role agents.

Track the run in Beads (`bd prime` rules apply). Epic `vv-2bt`; Task N of the plan is `vv-2bt.N`, chained so `bd ready -l repo:vvoloshyn.dev` shows the next one. Before a task: `bd update vv-2bt.N --claim`. After it: `bd close vv-2bt.N --reason "<commit sha and one line>"`. A task that ends on its Fallback: close it with the reason naming the fallback. Blocked: `bd note` why and leave it claimed. Work found along the way: `bd q "<title>" -l repo:vvoloshyn.dev` plus `bd dep add <new> vv-2bt.N --type discovered-from`. The post-launch issues (vv-7ht, vv-002, vv-151 and the three client-site credit issues) are not part of this run; do not claim them. If the session restarts, resume from `bd ready`.

Parallel work is allowed (owner, 2026-12-04): run independent tasks inside a phase at the same time with separate `builder` subagents, for example the sheet copy tasks 6-8, the layouts 14-16 and SEO tasks 22-24, as long as no two touch the same file; phase gates stay sequential.

Launch authorization, from the owner, for this run: the new site goes to production at https://vvoloshyn.dev unattended. You may merge the PR into `main` with `gh pr merge --squash --admin` in Task 28, once every precondition in the plan holds. The owner chose to launch English, Czech and Russian together with agent-drafted Czech and Russian copy that has passed the plan's copy review; the owner reviews them after launch.

Owner decisions you must not reopen: everything in the spec, plus: no Resend at launch (Gmail SMTP with the existing env vars); process sheet A-01.10 not routed; client-site credit PRs and the process sheet design are after launch.

When the plan leaves a choice open, make it, record it in the "Dropped during the run" or decisions list for Task 27, and continue. Do not stop to ask. Stop only where the plan says to stop. Never merge to `main` with a failing build, failing CI or a FAIL in the preview smoke; in that case production keeps the old site.

Keep the Orca workspace card current at each phase gate: `orca worktree set --worktree active --comment "<state>"` (load the orca-cli skill first).

Final message, in Russian, for the owner: production URL and status, smoke results, Lighthouse numbers, what was dropped or deferred, the owner checklist file path, and anything that needs the owner first.
