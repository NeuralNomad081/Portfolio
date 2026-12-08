---
type: Article
title: The $0.00085 answer: putting hard cost limits on an LLM chatbot
description: How I capped spend on this site's AI chat with worst-case budget reservation, per-visitor rate limits and a few prompt-level levers, using real numbers.
date: 2026-12-08
tags: [llm, cost, rate-limiting, gemini, supabase]
status: stable
---

The chat assistant on this site once stopped working for a very unglamorous reason: an outdated API key and an unpaid bill. When I brought it back, the brief I gave myself was simple. **It must be impossible for this widget to surprise me with a bill**, and normal visitors should never notice the limits.

Here's how that works, with the actual numbers.

## Step 1: measure a real request

Before you design limits, find out what one request costs. The bot runs on Gemini 3.5 Flash-Lite. A typical answer on this site measures:

- **~2,500 input tokens**, almost all of it the system prompt: my experience, projects, skills and blog index
- **~40 output tokens** for a short, punchy answer
- **≈ $0.00085 per answer** at list prices ($0.30 per 1M input tokens, $2.50 per 1M output tokens)

Look at the ratio: input dominates. So the first optimisation isn't clever. **Don't send what you don't need.** Cap the user message (1,000 characters), cap the conversation history (the last 10 turns, at most 6,000 characters, newest first), and keep the system prompt lean.

## Step 2: bound the worst case, not the average

Averages don't protect you. An attacker, or just a bug, sends the *worst* request over and over. So each request is costed pessimistically **before** the model is called:

```ts
// ~3 chars per token is deliberately pessimistic (real text is closer to 4)
const inputTokens = Math.ceil(inputChars / 3);
const reserved = inputTokens * 0.30 + MAX_OUTPUT_TOKENS * 2.50; // micro-dollars
```

With output capped at 600 tokens, the worst case is about **$0.0024**: almost 3× a real answer. That reservation is what counts against the budget, which means **real spend can never exceed the cap.** It typically lands at around a third of it.

Two more output-side levers:

- **`maxOutputTokens`** is a hard ceiling. Without it, cost is unbounded per request.
- **Thinking level `minimal`.** Reasoning tokens are billed as output. A portfolio Q&A doesn't need deliberation, so hidden thinking costs nothing.

## Step 3: four limits, checked atomically

| Limit | Default | Protects against |
|---|---|---|
| Per visitor, per minute | 6 | Bursts and scripts |
| Per visitor, per day | 40 | One person draining the budget |
| Global, per day | $1 | Distributed abuse |
| Global, per month | $10 | The thing that actually hurts |

At $0.0024 reserved per request, $1 a day is roughly **400 questions a day**. That's plenty for a portfolio, and it costs about $0.35 in reality.

On serverless, in-memory counters are useless: every instance has its own. The counters live in Postgres (Supabase), behind a single function that locks the four rows **in a fixed order**, checks every limit, and increments only if all of them pass:

```sql
perform 1 from private.chat_counters
 where bucket in (v_minute_key, v_day_key, v_gday_key, v_gmonth_key)
 order by bucket
   for update;
-- ...check all four limits; a rejected request consumes nothing...
```

I tested it by firing 20 concurrent requests from one visitor against a limit of 6. **Exactly 6 got through.** Row locks do the boring work.

## Step 4: think about who can call your limiter

The limiter is callable with the public key, which sounds alarming. It isn't, because of one design rule: **the function can only ever *add* to the counters.** There's deliberately no "refund the unused reservation" endpoint. With one, anyone could erase recorded spend. As it stands, the worst a malicious caller can do is burn quota, the same as spamming the chat. They can't make the model run, because only the server route calls Gemini.

Some other privacy and safety details:

- Visitors are identified by a **SHA-256 of their IP with a daily salt**. Raw IPs are never stored, and IDs can't be linked across days.
- If the database is unreachable, the route **falls back to an in-memory limiter** rather than failing open.
- Every response logs `in / out / thoughts / cost / reserved`, so spend is visible in the server logs.

## Step 5: fail politely

A rate limit is a UX surface. When a limit trips, the API returns `429` with a `Retry-After` header and a message written in the bot's own voice: "Give me 46s to catch my breath ⏳", or, when the budget is spent, a pointer to email me directly. A visitor who hits a limit still gets a path to talk to me.

## The checklist

1. Measure the input/output token split of a real request.
2. Trim inputs first: prompt, history, message length.
3. Hard-cap output tokens and turn thinking down when you don't need it.
4. Reserve the **worst-case** cost before calling the model. Never refund through a public path.
5. Enforce limits in shared, atomic storage, not instance memory.
6. Set a spend cap at the provider too. Defence in depth is cheap.

None of this is exotic. It's the difference between "it's probably fine" and "it can't cost more than $10 a month".
