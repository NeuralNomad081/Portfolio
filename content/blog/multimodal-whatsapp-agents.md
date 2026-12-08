---
type: Article
title: Multimodal WhatsApp agents that stay up: lessons from serving farmers
description: System design for a WhatsApp agent that answers from voice notes and photos, built as microservices around a queue to hold 99.9% uptime.
date: 2026-12-08
tags: [agents, multimodal, whatsapp, microservices, reliability]
status: stable
---

At Nexgrow Digital I built multimodal WhatsApp agents for farmers. People asked questions the way they actually communicate: **voice notes in their own language and photos of their crops**, often over patchy rural networks. The system held **99.9% uptime**. Here's the architecture that made that possible, and the trade-offs behind it.

## Why WhatsApp changes the design

A chat widget on a website gets a user who is waiting with the tab open. WhatsApp is different:

- **Webhooks expect a fast response.** You must acknowledge them immediately and do the real work later.
- **Messages arrive out of order and sometimes twice.** Retries are part of the platform.
- **Users send media, not text.** A message is often an audio file or an image that has to be downloaded and processed first.
- **Silence feels broken.** If an answer takes a while, the user needs to know you're on it.

Every one of these points pushes you toward an asynchronous, queue-based design.

## The shape of the system

```text
WhatsApp webhook ─► Ingress (ack < 1s) ─► Queue
                                            │
              ┌─────────────────────────────┼─────────────────────────┐
              ▼                             ▼                         ▼
     Media worker                  Agent orchestrator          Outbound sender
  (download, transcribe,       (context, tools, LLM call,     (rate-limited replies,
   image understanding)          safety checks)                 retries, receipts)
```

Each box is an independent microservice with one job:

1. **Ingress** validates the webhook signature, writes the raw event, enqueues it and returns `200`. Nothing slow ever happens on this path.
2. **Media worker** fetches voice notes and images. It turns audio into text and images into a structured description, then hands a normalised message to the agent.
3. **Agent orchestrator** assembles conversation context, calls the LLM with domain-knowledge tools, and runs output checks.
4. **Outbound sender** owns WhatsApp's send API: rate limits, retries and delivery receipts.

## Reliability patterns that earned the 99.9%

**Idempotency everywhere.** Each inbound message ID is processed at most once. Duplicate webhooks are expected, so they're detected and dropped before they produce duplicate answers.

**Isolate the slow, flaky parts.** Media processing and LLM calls are the components most likely to be slow or fail. Behind a queue, a spike in voice notes slows the media workers down. It never takes the webhook endpoint down.

**Retries with backoff, then a dead-letter queue.** Transient failures retry automatically. Anything that keeps failing lands in a dead-letter queue for inspection, rather than vanishing or looping forever.

**Graceful degradation.** If the model or a tool is unavailable, the user gets an honest holding reply and the job is retried. Getting no answer at all is the worst outcome on a messaging channel.

**Health checks per service.** Because each service scales and restarts on its own, one bad deploy or a stuck worker doesn't become a full outage.

## Multimodal is mostly a normalisation problem

The LLM shouldn't care whether a question started as audio, an image or text. Each modality is converted into a common message shape early:

```json
{ "user": "…", "lang": "hi", "text": "transcribed or typed question",
  "image_summary": "leaf with yellow patches near the veins", "media_refs": ["…"] }
```

One agent prompt and one toolset serve every input type. Adding a new modality means writing a new converter, not building a new agent.

## Designing the agent for its users

- **Reply in the user's language and register.** Short, practical answers suited to someone standing in a field.
- **Ask before guessing.** If a photo is unclear, a clarifying question beats a confident misdiagnosis.
- **Keep answers grounded.** Agronomic advice comes from vetted knowledge through tools, not from the model's general memory.

## The general lesson

The intelligence in an agent like this is maybe 20% of the engineering. The rest is plumbing: queues, idempotency, retries, media handling and observability. That plumbing is what makes a smart system something people can rely on every day.
