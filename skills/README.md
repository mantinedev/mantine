# Publishing Mantine skills

Edit skills in `skills/<name>/` on [Mantine’s `10.0` branch](https://github.com/mantinedev/mantine/tree/10.0/skills). Users install them from [mantinedev/skills](https://github.com/mantinedev/skills).

To publish, open [Actions → Sync skills](https://github.com/mantinedev/mantine/actions/workflows/sync-skills.yml), select **Run workflow**, and leave the branch set to `master`. The workflow reads the latest skills from `10.0`, including the public README and plugin files. It pushes one commit to the mirror’s `master` branch if anything changed, including skill removals.

For initial setup, add a write-enabled SSH deploy key to `mantinedev/skills` and store its private key in the `SKILLS_DEPLOY_KEY` Actions secret in `mantinedev/mantine`.
