(function () {
  "use strict";

  const SDK = window.__HERMES_PLUGIN_SDK__;
  if (!SDK || !window.__HERMES_PLUGINS__) return;
  const React = SDK.React;
  const h = React.createElement;
  const { useEffect, useMemo, useState } = SDK.hooks;
  const C = SDK.components;

  const palettes = {
    edison: { hair: "#2af1ff", hair2: "#147ca3", skin: "#f6c7a4", skin2: "#d99673", eye: "#13233a", mouth: "#e85d75", outfit: "#2f80ff", outfit2: "#132a62", accent: "#ffe66d", white: "#fff7e8" },
    research: { hair: "#3b2a1f", hair2: "#17100c", skin: "#ddb28f", skin2: "#b88464", eye: "#102018", mouth: "#d35d6e", outfit: "#39d98a", outfit2: "#176345", accent: "#a7ffcf", white: "#fff7e8" },
    browser: { hair: "#6d28d9", hair2: "#35115f", skin: "#f2c3b0", skin2: "#ca8d7f", eye: "#12142d", mouth: "#e85d75", outfit: "#c77dff", outfit2: "#5a189a", accent: "#ff9f1c", white: "#fff7e8" },
    ops: { hair: "#2f2118", hair2: "#120c08", skin: "#e7ad7c", skin2: "#bd7a4f", eye: "#19130e", mouth: "#c94f5f", outfit: "#f77f00", outfit2: "#7f4f24", accent: "#70e000", white: "#fff7e8" },
    media: { hair: "#ff70a6", hair2: "#9d174d", skin: "#f8c8bc", skin2: "#d99183", eye: "#251326", mouth: "#ef476f", outfit: "#f15bb5", outfit2: "#6d214f", accent: "#fee440", white: "#fff7e8" },
    calendar: { hair: "#26364a", hair2: "#101827", skin: "#efc2a6", skin2: "#c88768", eye: "#0b1d2a", mouth: "#d95f76", outfit: "#5aa9e6", outfit2: "#16425b", accent: "#ffafcc", white: "#fff7e8" },
    whatsapp: { hair: "#1f7a5b", hair2: "#075e54", skin: "#d8a47f", skin2: "#a96f50", eye: "#05251f", mouth: "#d65f72", outfit: "#25d366", outfit2: "#075e54", accent: "#ffffff", white: "#fff7e8" }
  };

  const humanSprite = [
    "....HHHHHH......",
    "...HHHHHHHH.....",
    "..HHHHHHHHHH....",
    "..HHSSSSSSHH....",
    ".HHSSSSSSSSHH...",
    ".HHSEEESSEEHH...",
    ".HHSSSSSSSSHH...",
    "..HSSMSSMSSH....",
    "...SSSSSSSS.....",
    "....SSSSSS......",
    "...AOOOOOOA.....",
    "..AAOOOOOOAA....",
    ".AAOODDODOOAA...",
    ".AAOOOOOOOOAA...",
    "...OODDDDOO.....",
    "...OOD..DOO.....",
    "...OOD..DOO.....",
    "...KK....KK.....",
    "..KKK....KKK....",
    ".KKK......KKK..."
  ];

  const agents = [
    { id: "edison", label: "Edison", profile: "default", role: "chief ghost / orchestration", x: 48, y: 36, room: "control", mood: "thinking", bubble: "default profile · coordinating ⚡", hair: "side-swept", accessory: "crown" },
    { id: "research", label: "Research", profile: "agent-research", role: "market intel / web search", x: 22, y: 32, room: "research", mood: "curious", bubble: "agent-research · finding clues…", hair: "bob", accessory: "glasses" },
    { id: "browser", label: "Browser", profile: "agent-browser", role: "web ops / forms", x: 70, y: 31, room: "web", mood: "scouting", bubble: "agent-browser · tabs open!", hair: "long", accessory: "headset" },
    { id: "ops", label: "Ops", profile: "agent-ops", role: "automation / scripts", x: 38, y: 63, room: "ops", mood: "building", bubble: "agent-ops · running tools", hair: "short", accessory: "toolbelt" },
    { id: "media", label: "Media", profile: "agent-media", role: "video / creative", x: 72, y: 66, room: "media", mood: "sparkly", bubble: "agent-media · make it pop", hair: "wavy", accessory: "bow" },
    { id: "calendar", label: "Calendar", profile: "agent-calendar", role: "schedule / reminders", x: 53, y: 72, room: "ops", mood: "tidy", bubble: "agent-calendar · on time", hair: "neat", accessory: "beret" },
    { id: "whatsapp", label: "Comms", profile: "agent-comms", role: "inbox / WhatsApp / email", x: 17, y: 67, room: "comms", mood: "friendly", bubble: "agent-comms · conservative replies", hair: "curly", accessory: "phone" }
  ];

  function cx() { return Array.from(arguments).filter(Boolean).join(" "); }
  function safeText(value, fallback) { return value == null || value === "" ? fallback : String(value); }

  function useLiveData() {
    const [state, setState] = useState({ status: null, sessions: [], profiles: [], error: null, tick: 0, heartbeat: 0 });
    useEffect(function () {
      let alive = true;
      async function load() {
        try {
          const status = await SDK.api.getStatus();
          let sessions = [];
          let profiles = [];
          try {
            const resp = await SDK.api.getSessions(12);
            sessions = resp.sessions || [];
          } catch (_) { sessions = []; }
          try {
            const profileResp = await SDK.fetchJSON("/api/profiles");
            profiles = profileResp.profiles || [];
          } catch (_) { profiles = []; }
          if (alive) setState(function (prev) { return { status, sessions, profiles, error: null, tick: Date.now(), heartbeat: prev.heartbeat + 1 }; });
        } catch (err) {
          if (alive) setState(function (prev) { return Object.assign({}, prev, { error: String(err), tick: Date.now(), heartbeat: prev.heartbeat + 1 }); });
        }
      }
      load();
      const timer = setInterval(load, 4000);
      return function () { alive = false; clearInterval(timer); };
    }, []);
    return state;
  }

  function Badge(props) { return h("span", { className: cx("acc-badge", props.tone) }, props.children); }
  function Room(props) { return h("div", { className: cx("acc-room", props.className), style: props.style }, h("div", { className: "acc-room-title" }, props.title), props.children); }

  function PixelSprite({ agent, active, size }) {
    const p = palettes[agent.id] || palettes.edison;
    return h("div", {
      className: cx("acc-human-wrap", active && "active", size === "small" && "small", "hair-" + agent.hair, "accessory-" + agent.accessory),
      style: {
        "--hair": p.hair, "--hair2": p.hair2, "--skin": p.skin, "--skin2": p.skin2,
        "--eye": p.eye, "--mouth": p.mouth, "--outfit": p.outfit, "--outfit2": p.outfit2,
        "--accent": p.accent, "--white": p.white
      }
    },
      h("div", { className: "acc-portrait-glow" }),
      h("div", { className: "acc-accessory" }),
      h("div", { className: "acc-human-sprite", "aria-hidden": true },
        humanSprite.flatMap(function (row, y) {
          return row.split("").map(function (ch, x) {
            return h("i", { key: y + "-" + x, className: ch === "." ? "empty" : "p" + ch });
          });
        })
      ),
      h("div", { className: "acc-cheek left" }),
      h("div", { className: "acc-cheek right" }),
      h("div", { className: "acc-feet-shadow" })
    );
  }

  function AgentAvatar({ agent, active, index, heartbeat }) {
    const wiggle = ((heartbeat + index) % 3) - 1;
    return h("div", {
      className: cx("acc-agent", active && "active", "agent-" + agent.id),
      style: { left: agent.x + "%", top: agent.y + "%", "--delay": (index * -0.37) + "s", "--wiggle": wiggle + "px" },
      title: agent.label + " — " + agent.role
    },
      h("div", { className: "acc-bubble" }, agent.bubble),
      h(PixelSprite, { agent, active }),
      h("div", { className: "acc-agent-tag" }, agent.label),
      active ? h("div", { className: "acc-agent-pulse" }) : null,
      active ? h("div", { className: "acc-sparkles" }, h("span"), h("span"), h("span")) : null
    );
  }

  function deriveLiveAgents(status, sessions) {
    const activeCount = status ? status.active_sessions || 0 : 0;
    const gatewayOk = !!(status && status.gateway_running);
    const live = new Set(["edison"]);
    if (gatewayOk) live.add("whatsapp");
    if (activeCount > 0) ["research", "browser", "ops"].forEach(function (x) { live.add(x); });
    const text = sessions.map(function (s) { return (s.title || "") + " " + (s.preview || "") + " " + (s.platform || ""); }).join("\n");
    if (/video|image|media|higgs|facebook|creative|design/i.test(text)) live.add("media");
    if (/calendar|cron|weather|schedule|meeting|reminder/i.test(text)) live.add("calendar");
    if (/research|search|scrape|market|lead|company/i.test(text)) live.add("research");
    if (/browser|website|form|dashboard|page|vercel/i.test(text)) live.add("browser");
    return live;
  }

  function profilesByName(profiles) {
    const out = {};
    (profiles || []).forEach(function (p) { out[p.name] = p; });
    return out;
  }

  function profileForAgent(agent, byName) {
    return byName[agent.profile] || null;
  }

  function profileBadgeTone(profile) {
    if (!profile) return "amber";
    return profile.gateway_running || profile.is_default ? "green" : "cyan";
  }

  function MiniTaskCards({ sessions }) {
    const sample = sessions.slice(0, 5);
    const fallback = [
      { title: "Watch inbox", platform: "whatsapp", message_count: 1 },
      { title: "Check schedules", platform: "calendar", message_count: 2 },
      { title: "Prepare visual demo", platform: "media", message_count: 3 }
    ];
    return h("div", { className: "acc-floating-tasks" }, (sample.length ? sample : fallback).map(function (s, idx) {
      return h("div", { key: idx, className: "acc-task-card", style: { "--n": idx } },
        h("span", { className: "acc-task-pin" }),
        h("strong", null, safeText(s.title || s.summary, "Untitled task").slice(0, 28)),
        h("small", null, safeText(s.platform || s.source, "agent") + " · " + safeText(s.message_count, 0) + " msgs")
      );
    }));
  }

  function RecentSessions({ sessions }) {
    if (!sessions.length) return h("div", { className: "acc-empty" }, "No recent sessions loaded yet.");
    return h("div", { className: "acc-session-list" }, sessions.slice(0, 7).map(function (s, idx) {
      const title = safeText(s.title || s.summary, "Untitled session");
      const platform = safeText(s.platform || s.source, "agent").toUpperCase();
      return h("div", { className: "acc-session", key: s.id || idx },
        h("div", { className: "acc-session-main" }, h("strong", null, title), h("span", null, safeText(s.preview, "").slice(0, 120))),
        h("div", { className: "acc-session-meta" }, h(Badge, { tone: "cyan" }, platform), h("span", null, safeText(s.model, "model")), h("span", null, s.message_count ? s.message_count + " msgs" : ""))
      );
    }));
  }

  function PlatformPanel({ status }) {
    const platforms = status && status.gateway_platforms ? Object.entries(status.gateway_platforms) : [];
    return h("div", { className: "acc-platforms" }, platforms.length ? platforms.map(function ([name, p]) {
      const ok = p.state === "connected" || p.state === "running";
      return h("div", { className: "acc-platform", key: name }, h("span", { className: cx("acc-dot", ok ? "ok" : "warn") }), h("span", null, name), h(Badge, { tone: ok ? "green" : "amber" }, p.state || "unknown"));
    }) : h("div", { className: "acc-empty" }, "No messaging platforms found"));
  }

  function KawaiiRoster({ liveAgentIds, profiles, heartbeat }) {
    const byName = profilesByName(profiles);
    return h("div", { className: "acc-roster" }, agents.map(function (agent, idx) {
      const active = liveAgentIds.has(agent.id);
      const profile = profileForAgent(agent, byName);
      return h("div", { className: cx("acc-roster-card", active && "active", profile && "profile-backed"), key: agent.id },
        h(PixelSprite, { agent, active, size: "small" }),
        h("div", { className: "acc-roster-copy" },
          h("strong", null, agent.label),
          h("small", null, agent.role),
          h("em", null, agent.mood),
          h("code", { className: "acc-profile-code" }, profile ? ("profile: " + profile.name) : ("missing: " + agent.profile))
        ),
        h("div", { className: "acc-roster-badges" },
          h(Badge, { tone: active ? "green" : "gray" }, active ? "awake" : "nap"),
          h(Badge, { tone: profileBadgeTone(profile) }, profile ? (profile.gateway_running ? "gateway" : "profile") : "create")
        )
      );
    }));
  }

  function ProfileAlignmentPanel({ profiles }) {
    const byName = profilesByName(profiles);
    return h("div", { className: "acc-profile-align" },
      agents.map(function (agent) {
        const profile = profileForAgent(agent, byName);
        return h("div", { className: cx("acc-profile-row", profile && "ok"), key: agent.id },
          h("div", null, h("strong", null, agent.label), h("span", null, agent.role)),
          h("code", null, agent.profile),
          h(Badge, { tone: profile ? "green" : "amber" }, profile ? "SOUL.md role" : "missing")
        );
      })
    );
  }

  function CommandCentre() {
    const { status, sessions, profiles, error, tick, heartbeat } = useLiveData();
    const liveAgentIds = useMemo(function () { return deriveLiveAgents(status, sessions); }, [status, sessions]);
    const activeCount = status ? status.active_sessions || 0 : 0;
    const gatewayOk = !!(status && status.gateway_running);

    return h("div", { className: "acc-shell acc-kawaii" },
      h("div", { className: "acc-hero" },
        h("div", null, h("div", { className: "acc-kicker" }, "Hermes Profile-backed Multi-Agent Office"), h("h1", null, "Agent Command Centre"), h("p", null, "Each visible agent is now mapped to a real Hermes profile with its own SOUL.md role, isolated sessions, memory, skills, and config.")),
        h("div", { className: "acc-hero-stats" }, h("div", null, h("strong", null, activeCount), h("span", null, "active sessions")), h("div", null, h("strong", null, gatewayOk ? "ONLINE" : "OFFLINE"), h("span", null, "gateway")), h("div", null, h("strong", null, agents.length + "/" + profiles.length), h("span", null, "agent profiles")))
      ),
      error ? h("div", { className: "acc-error" }, error) : null,
      h("div", { className: "acc-grid" },
        h("section", { className: "acc-map-card" },
          h("div", { className: "acc-map-toolbar" }, h("span", null, "Pixel floorplan"), h(Badge, { tone: gatewayOk ? "green" : "amber" }, gatewayOk ? "live" : "checking"), h("span", { className: "acc-time" }, tick ? new Date(tick).toLocaleTimeString() : "")),
          h("div", { className: "acc-map" },
            h(Room, { title: "Research Library", className: "research", style: { left: "3%", top: "8%", width: "31%", height: "36%" } }),
            h(Room, { title: "Main Control", className: "control", style: { left: "35%", top: "8%", width: "29%", height: "36%" } }),
            h(Room, { title: "Browser Café", className: "web", style: { left: "65%", top: "8%", width: "32%", height: "36%" } }),
            h(Room, { title: "Comms Lounge", className: "comms", style: { left: "3%", top: "48%", width: "31%", height: "42%" } }),
            h(Room, { title: "Automation Workshop", className: "ops", style: { left: "35%", top: "48%", width: "29%", height: "42%" } }),
            h(Room, { title: "Creative Studio", className: "media", style: { left: "65%", top: "48%", width: "32%", height: "42%" } }),
            h("div", { className: "acc-cable c1" }), h("div", { className: "acc-cable c2" }), h("div", { className: "acc-cable c3" }), h("div", { className: "acc-data-river" }),
            h(MiniTaskCards, { sessions }),
            agents.map(function (agent, index) { return h(AgentAvatar, { key: agent.id, agent, index, active: liveAgentIds.has(agent.id), heartbeat }); })
          )
        ),
        h("aside", { className: "acc-side" },
          h(C.Card, null, h(C.CardHeader, null, h(C.CardTitle, null, "Profile-backed Agent Team")), h(C.CardContent, null, h(KawaiiRoster, { liveAgentIds, profiles, heartbeat }))),
          h(C.Card, null, h(C.CardHeader, null, h(C.CardTitle, null, "Profiles ↔ Roles Alignment")), h(C.CardContent, null, h(ProfileAlignmentPanel, { profiles }))),
          h(C.Card, null, h(C.CardHeader, null, h(C.CardTitle, null, "Connected Inputs")), h(C.CardContent, null, h(PlatformPanel, { status }))),
          h("div", { className: "acc-links" }, h("a", { href: "/kanban" }, "Open Kanban Board"), h("a", { href: "/profiles" }, "Manage Agent Profiles"), h("a", { href: "/chat" }, "Open Live Chat"))
        )
      ),
      h(C.Card, { className: "acc-bottom" }, h(C.CardHeader, null, h(C.CardTitle, null, "Recent Agent Activity")), h(C.CardContent, null, h(RecentSessions, { sessions })))
    );
  }

  window.__HERMES_PLUGINS__.register("agent-command-centre", CommandCentre);
})();
