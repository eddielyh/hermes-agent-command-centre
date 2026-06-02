# Hermes Agent Command Centre

A drop-in dashboard plugin for [Hermes Agent](https://github.com/NousResearch/hermes-agent) that adds a visual **Agent Command Centre** page.

It renders a profile-backed multi-agent control room with pixel agents, recent sessions, gateway/platform status, profile alignment, and quick links into Hermes surfaces such as Chat, Profiles, and Kanban.

## Install

Run this on the machine where Hermes Agent is installed:

```bash
curl -fsSL https://raw.githubusercontent.com/eddielyh/hermes-agent-command-centre/main/install.sh | bash
```

Then start or restart the dashboard:

```bash
hermes dashboard --no-open --tui
```

Open:

```text
http://127.0.0.1:9119/command-centre
```

If the dashboard was already running and the tab does not appear, restart it:

```bash
hermes dashboard --stop
hermes dashboard --no-open --tui
```

## Manual install

Copy this folder structure into your Hermes home:

```text
~/.hermes/plugins/agent-command-centre/dashboard/
├── manifest.json
└── dist/
    ├── index.js
    └── style.css
```

The plugin route is configured in `manifest.json` as `/command-centre`.

## Notes

- Requires Hermes Agent's dashboard plugin system.
- Uses the dashboard SDK exposed by Hermes; no build step required.
- The visible agents are mapped to Hermes profile names such as `default`, `agent-research`, `agent-browser`, `agent-ops`, `agent-media`, `agent-calendar`, and `agent-comms`. Missing profiles are shown as missing; the UI still works.
