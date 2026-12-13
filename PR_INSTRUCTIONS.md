# Pull request instructions

## Split shared work out first

When raising a set of PRs, put common changes in a separate PR against `main`. Branch every dependent change from that shared branch and target it in GitHub so reviewers see only the feature diff. Independent changes can go directly against `main`.

For example, if three fixes need a new `runCli` test helper, add the helper and its tests once in the shared PR. Each fix imports the helper and adds only its own scenarios. If the helper is already on `main`, branch from the updated `main`.

1. Link the shared PR in each dependent description and state the merge order.
2. Review and merge the shared change first. Keep its branch until the dependent PRs are retargeted.
3. Update each dependent branch from `main` and retarget it to `main`. If the shared PR was squash-merged, replay only the feature commits on the new base.
4. Check **Files changed** for repeated code or unrelated edits. Resolve conflicts and rerun the tests before merging each PR.

## Make each change easy to review

- Keep one behavior change per PR. Explain the problem, the user-visible effect, and any limits in plain language.
- Include a regression test where applicable. Run `npm test` on Node 24 and report what passed, what was mocked, and any checks you skipped.
- Name conflicting PRs by number and explain what the resolution must preserve.
