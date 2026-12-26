# Runway clips

Generates short clips for the workshop **before** the event, from GitHub or your own computer. The game only plays the finished MP4 files: it never calls Runway and never holds the API key.

## From a phone (GitHub Actions)

1. Once: in the repository, **Settings > Secrets and variables > Actions > New repository secret**. Name `BONNEVILLE`, value: the Runway key.
2. **Actions > Runway clip > Run workflow**. Choose `check` (free) or `generate` (ONE paid take).
3. Open the finished run: the summary shows the result and the clip is under **Artifacts**.

The repository is public, so run logs and clips can be seen by others. The key stays hidden. For another take start a new run; do not use "Re-run".

## On a computer: setup (once)

1. Install Node.js 20 or later.
2. In https://dev.runway.com create a project and an API key. The project needs credits.
3. In this folder run `npm install`.
4. Create a file named `.env` in this folder with one line: `RUNWAYML_API_SECRET=your_key`. Git ignores it. This repository is public: never put the key in any other file.

## On a computer: use

```
node --env-file=.env generate.mjs check bfp-1a             # access and price, no credits
node --env-file=.env generate.mjs generate bfp-1a --yes    # ONE paid take, saved in out/
node --env-file=.env generate.mjs resume bfp-1a TASK_ID    # download a paid task again
```

Each `generate` is one new paid take. `npm test` uses a fake server and costs nothing.

Shot list and prompts for the Runway app: [`shots.md`](shots.md).

## Rules for people and coding agents

- Work on a branch and open a pull request. `main` publishes straight to the live game.
- Agents do not run `generate`, here or in GitHub Actions; Saúl does.
- Takes in `out/` are not committed. Only an approved clip goes into the game.
- Every clip passes the `review` list in its prompt file before it is used.
- The current animation stays as the fallback if a clip does not load.
