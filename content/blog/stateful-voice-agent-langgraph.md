---
type: Article
title: Under 3 seconds a turn: building a stateful voice agent with LangGraph
description: Six pivots from my Voice AI Receptionist, covering WebSockets to inline SSE, FAISS to pgvector, MemorySaver to Postgres checkpoints, and why a state machine beats free-form ReAct.
date: 2026-12-08
tags: [agents, langgraph, voice, latency, system-design]
status: stable
---

[Voice AI Receptionist](https://github.com/NeuralNomad081/Hospital-Voice-Receptionist) is a voice-first, stateful assistant for a hospital front desk. A patient holds a button (or lets voice-activity detection notice they're talking), asks a question or books an appointment, and hears the reply in near real time. A LangGraph orchestrator on Gemini drives the conversation, a Postgres + pgvector layer answers policy questions, and a slot table plus Google Calendar sync handles bookings.

Four constraints drove every decision:

1. **Conversational latency:** under 3 seconds per turn on the happy path.
2. **Privacy by default:** patient audio never touches disk, and logs are scrubbed of PII.
3. **Serverless-deployable:** no long-running processes and no in-memory state.
4. **Stateful across turns:** it remembers the conversation without dragging the whole transcript into every prompt.

The interesting part is what I threw away to meet them.

## Pivot 1: WebSockets → Server-Sent Events

The first version streamed audio and responses over WebSockets. But once the user stops talking, a turn is one-shot: request in, stream out. The bidirectional channel was pure overhead. Serverless platforms also support streaming HTTP responses but not WebSockets.

SSE on a single `POST` endpoint works over plain HTTPS with a normal auth header. There's no upgrade handshake and no proxy quirks.

## Pivot 2: local FAISS → pgvector

A FAISS index on local disk doesn't survive across container instances, and building it at startup cost 10–20 seconds of cold start. Moving vectors into the Postgres I already needed for appointment slots meant one less storage system to run. The index build moved into a one-off CLI script, so the runtime only ever queries.

## Pivot 3: local speech-to-text → hosted Whisper

Running `faster-whisper` locally worked fine on a laptop. In production it pushed the function bundle past serverless size limits and loaded a ~140 MB model on every cold start. A hosted `whisper-large-v3-turbo` endpoint was faster (~300 ms p50 versus ~600 ms), more accurate, and cheap enough per minute to be a non-issue. One rule made it fast in practice: **keep a module-level HTTP client** so connections stay warm.

## Pivot 4: background tasks → inline streaming

My "elegant" design returned `202 Accepted` from the POST and did the work in a background task, broadcasting events over a separate stream endpoint. In practice it fell apart:

- Serverless platforms kill background work once the response is sent.
- If the client's stream connected a moment late, the first events vanished.
- The in-process pub/sub pinned each conversation to a single instance.

The fix was boring and correct: **return the SSE stream inline on the same response.** One HTTP exchange, no race, no per-instance state.

## Pivot 5: `MemorySaver` → Postgres checkpoints

LangGraph's `MemorySaver` is what every tutorial uses, and it's a liability once you scale horizontally. Each container has its own copy of the state, so turn two lands on a different box and the patient has to introduce themselves again. Switching to `AsyncPostgresSaver` lets any instance pick up any conversation, and restarts lose nothing. In local development it falls back to in-memory checkpoints, so nobody needs Postgres just to say hello.

## Pivot 6: why a state machine, not free-form ReAct

In a receptionist, "creative" tool use is a bug. I want to know exactly when the model will check availability, book a slot or ask a clarifying question. So the graph is explicit:

```text
START → prune → chat → (tools? → prune) → END
```

- **`prune`** is rolling-summary memory. The last few exchanges stay verbatim. Older messages are summarised by a low-temperature call into a running summary that's prepended to the system prompt. Naive truncation forgets the patient's name three turns in. Summaries don't.
- **`chat`** rebuilds the system prompt every turn with the current date, time and timezone, which prevents "what's today?" hallucinations for the price of a few hundred tokens.
- **`tools`** is a standard tool node.

Things I tested and deliberately left out: an **intent-classification node** up front, because its added latency cost more than it gained in routing, since the model's native function calling was good enough.

One subtle bug worth sharing: the model API rejects conversations that start partway through a tool-call sequence. The pruner occasionally evicted the call but kept its result, which caused 400 errors. The fix was to **evict only up to a clean user-message boundary**.

## The one real race condition: double booking

Checking availability and then booking is a two-step flow. Two patients can see the same slot in the same second, and both confirm. The solution is a **short-lived reservation**: surfacing a slot to a patient reserves it for 90 seconds, and slots reserved by someone else are hidden from other patients' availability checks. It's cheap, it's explicit, and it shuts the race window without global locks.

## What generalises

- **Pick the transport for the interaction, not the hype.** Turn-based voice is request/response with streaming.
- **State belongs in a database the moment you have two instances.**
- **Deterministic graphs beat clever agents** when the actions have real-world consequences.
- **Latency budgets are won in cold starts and connection reuse**, not just model choice.
