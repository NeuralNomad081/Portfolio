---
type: Article
title: Designing agentic root-cause analysis for logistics
description: The architecture patterns behind an LLM agent that investigates supply anomalies: deterministic tools, hypothesis loops, evidence-backed verdicts and humans in the loop.
date: 2026-12-08
tags: [agents, rca, system-design, claude, aws]
status: stable
---

Right now I build AI-powered root-cause analysis (RCA) and resolution pipelines for a large energy company's US and EU logistics, using Anthropic Claude on AWS. The result I'm proudest of: **anomaly investigation time is down 90–95%** for transatlantic engineering teams.

I can't share client specifics, so this post is about the *design patterns*. They apply to any "why did this go wrong?" problem, from shipments to cloud incidents.

## Why RCA suits agents, and why naive agents fail at it

An investigation is a loop: notice something odd, form a hypothesis, pull evidence, rule things out, repeat. A capable engineer does it by hopping between dashboards, telemetry, tickets and runbooks. That's exactly the shape of a tool-using agent.

The naive version fails in predictable ways. It invents a plausible cause, writes its own wrong query, or stops at the first correlation. Every pattern below exists to prevent one of those failures.

## Pattern 1: deterministic tools, narrow interfaces

The model should never improvise data access. Each data source gets a small, typed tool:

```text
get_shipment_timeline(shipment_id)      -> ordered status events
get_route_telemetry(route_id, window)   -> aggregated metrics, not raw rows
find_similar_incidents(signature, k)    -> past resolved cases + their causes
get_runbook(anomaly_type)               -> the investigation playbook
```

Rules I hold to:

- **Return aggregates, not firehoses.** Tools summarise server-side, so the model reasons over dozens of tokens, not thousands of rows.
- **Make tools idempotent and read-only.** Investigation never mutates anything.
- **Validate arguments in code.** A bad ID gets a clear error the model can recover from, not an exception.

## Pattern 2: hypotheses are explicit state

Instead of free-form "thinking", the agent keeps a structured list of hypotheses, each with a status and the evidence for and against it:

```json
{ "hypothesis": "carrier handoff delay at transfer hub",
  "status": "supported",
  "evidence": ["timeline: 14h gap between scan events", "3 similar incidents last month"] }
```

That buys three things. The loop can't silently drop a lead. You can cap iterations per hypothesis. And the final report writes itself from the state rather than from the model's memory.

## Pattern 3: verdicts must cite evidence

The agent's output is a verdict object, not prose: the probable cause, a confidence level, the evidence references, and the recommended resolution. **Every claim has to point at a tool result.** A deterministic check rejects verdicts that reference evidence nobody retrieved. It's the cheapest hallucination guard I know.

## Pattern 4: route by difficulty

Not every anomaly needs the full loop:

1. **Known signature?** Match against resolved incidents and apply the playbook. This is fast and cheap.
2. **Familiar category, new instance?** Run a bounded investigation with the relevant runbook.
3. **Genuinely novel?** Run the full hypothesis loop, then hand off to an engineer with everything gathered.

Routing keeps cost and latency proportional to difficulty. In operational data, most anomalies resemble something seen before, so the cheap path handles a lot of the volume.

## Pattern 5: humans approve actions, not investigations

The agent investigates autonomously. **Resolution actions** such as re-routing, escalating to a carrier or changing a dispatch go through a human approval step, with the evidence attached. Engineers stop doing the gathering and spend their time on judgement. Across fleet dispatch and issue-resolution workflows, that shift has removed hundreds of manual triage hours per quarter.

## Pattern 6: the loop has a budget

Every investigation has a maximum number of tool calls, a token budget and a wall-clock timeout. When it hits a limit, it doesn't fail. It **returns what it has**, marked incomplete. A partial, honest report beats a confident wrong one.

## Pattern 7: every run is a trace

Store the full trace of each investigation: tool calls, hypotheses and the verdict. Traces are how you debug the agent, build evaluation sets from real incidents, and grow the library of resolved cases that Pattern 4 depends on. The system gets better simply by being used.

## What I'd tell someone starting out

Treat the LLM as the investigator's *reasoning*, and keep everything else as boring, deterministic software: data access, arithmetic, validation, permissions. The model decides *what to look at next*. Code decides *what's true*.
