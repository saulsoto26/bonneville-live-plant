# Runway clips

Generates short clips for the workshop **before** the event, on your own computer. The game only plays the finished MP4 files: it never calls Runway and never holds the API key.

## Setup (once)

1. Install Node.js 20 or later.
2. In https://dev.runway.com create a project and an API key. The project needs credits.
3. In this folder run `npm install`.
4. Create a file named `.env` in this folder with one line: `RUNWAYML_API_SECRET=your_key`. Git ignores it. This repository is public: never put the key in any other file.

## Use

```
node --env-file=.env generate.mjs check bfp-1a             # access and price, no credits
node --env-file=.env generate.mjs generate bfp-1a --yes    # ONE paid take, saved in out/
node --env-file=.env generate.mjs resume bfp-1a TASK_ID    # download a paid task again
```

Each `generate` is one new paid take. `npm test` uses a fake server and costs nothing.

## Rules for people and coding agents

- Work on a branch and open a pull request. `main` publishes straight to the live game.
- Agents do not run `generate`; Saúl does.
- Takes in `out/` are not committed. Only an approved clip goes into the game.
- Every clip passes the `review` list in its prompt file before it is used.
- The current animation stays as the fallback if a clip does not load.
