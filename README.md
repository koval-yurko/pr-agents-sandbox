# pr-agents-sandbox

The test repo of [pr-agents](https://github.com/koval-yurko/pr-agents). The Reviewer, the Steward and Approvals run here on real pull requests. Live tests and eval runs use this repo. Do not use it for other work.

## Files on `main`

| Path | Purpose |
| --- | --- |
| `src/`, `test/` | Small demo code with tests. The planted bugs of the eval cases change these files. |
| `CLAUDE.md`, `REVIEW.md` | The project rules and review rules that the Reviewer reads. Some eval cases test these rules. |
| `.github/workflows/ci.yml` | The `CI` workflow. It runs `npm test`. The Steward fixes its failures. |
| `.github/workflows/pr-agents.yml` | Calls the shared workflow `run-agent.yml` of pr-agents for the 3 agents. To test a pr-agents branch, change `@master` to `@<branch>` for 1 agent, and change it back after the test. |
| `.pr-agents/approvals.yml` | The root Approvals policy. |
| `.pr-agents/classifiers/` | Custom classifiers of the Approvals live tests: `docs_only` (a yes or no answer), `tiny_budget` (stops at its budget) and `security_scan` (reports findings). The root policy does not use them now, so they cost nothing. |
| `web/.pr-agents/approvals.yml` | A directory policy, for the live tests of nested policy files. |

## Branches and pull requests

- `eval/case-*`: the planted Reviewer cases of `evals/cases.json` in pr-agents.
- `eval/steward-*`: the Steward cases of `evals/steward-cases.json` in pr-agents.
- `platform-proof`: the branch of test PR 6. Use PR 6 for `@pr-agents ping` and other short tests.

Do not delete or change the `eval/*` branches or PR 6.

## Settings

- The ruleset "PR Agents Approvals" requires the check `PR Agents Approvals` on `main`.
- The variables `REVIEWER_APP_ID`, `STEWARD_APP_ID` and `APPROVALS_APP_ID` and the secrets of the 3 App keys, the model key, Supabase and Langfuse are Actions settings.
- The repo has no Dependabot set-up. A Dependabot live test must first add dependencies to `package.json`, a `.github/dependabot.yml`, and each key that the agents need as a Dependabot secret.
