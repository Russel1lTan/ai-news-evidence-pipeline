# Low-cost OpenClaw setup

## Cost shape

The deterministic Node pipeline has no third-party dependencies and no API cost.
Use OpenClaw only for source reading, translation, judgment, and browser actions.
Keep the watchlist at six sources and run every 30 minutes, not continuously.
Use a small/local model for scanning; escalate only changed, qualifying posts.

## First run

1. Install Node 24 or newer and OpenClaw.
2. Point the OpenClaw agent workspace at this repository, or copy AGENTS.md and
   config/sources.example.json into its workspace.
   If plugins.allow already exists in the OpenClaw config, merge "browser"
   into that list. Do not replace other enabled plugins. A root browser block
   with browser.enabled=true is the other supported activation path.
3. Run:
   npm test
   npm run process
4. Inspect out/<story>/manifest.json and the five HTML cards.
5. Start the isolated browser:
   openclaw browser --browser-profile openclaw doctor
   openclaw browser --browser-profile openclaw start
6. Open Xiaohongshu Creator Center and log in manually.

## Suggested scheduler

Create an isolated 30-minute scan job. Replace xhs-intel with your agent id:

  openclaw automations create "*/30 * * * *" \
    "Follow AGENTS.md. Scan only configured sources. Process only new primary-source posts. Build a candidate JSON, run the deterministic pipeline, and place blocked items in review. During shadow mode never click Publish." \
    --name "XHS AI person intel scan" \
    --session isolated \
    --agent xhs-intel \
    --no-deliver

Run it once manually and inspect history before leaving it enabled:

  openclaw automations list
  openclaw automations run <job-id> --wait --wait-timeout 10m
  openclaw automations runs --id <job-id> --limit 10

## Rollout

- Days 1-7: draft and preview only; approve every post manually.
- Days 8-14: auto-publish only model/feature releases from official sources.
- Later: consider confirmed pricing, quota, and incident updates.
- Keep speculation, ambiguous roles, and incomplete context manual forever.

## Expected monthly cost

With a local scanner and paid-model escalation only for qualified changes, the
software cost can be zero and model spend can stay in the low single digits.
Actual cost depends on model/provider and source activity. Browser posting itself
does not require a paid social-media API.
