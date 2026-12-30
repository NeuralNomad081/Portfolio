---
type: Article
title: Wayfare: building an AI trip planner that also splits the bill
description: How I built Wayfare, a trip planning SaaS that suggests places on your budget, turns them into a day-by-day plan and works out who owes whom.
date: 2026-12-30
tags: [saas, llm, travel, gemini, nextjs]
status: stable
---

[Wayfare](https://trip.shashwatai.me) is a trip planning app I built and run. You tell it where you are going, when, and what you can spend. It suggests places that fit, turns the ones you save into a day-by-day plan, and keeps track of who paid for what along the way.

Planning a trip and splitting its costs usually happen in different apps. I wanted both in one place, because they are about the same thing: **the budget**.

## What it does

- **Suggests places.** Stays, sights, food and activities that fit your dates, budget and interests.
- **Plans the days.** Pick a stay, save the places you like, and Wayfare arranges them into mornings, afternoons and evenings for trips of up to 14 days.
- **Works for groups.** Invite people by email or share one link. Everyone sees the same ideas and budget.
- **Splits expenses.** Record a cost in any currency and see who owes whom. It also works for a dinner or a flat bill with no trip attached.

It runs in the browser and can be installed on a phone like an app. Wayfare is not a travel agent, so it does not make bookings or move money between people. The suggestions come from AI, so check prices and opening times before you book.

## Ask the model for data, not an essay

A chatbot can write a pleasant paragraph about Goa. An app needs something it can save, sort and put on a card. So every suggestion request returns structured output that follows a schema: a category, a specific place name, a short reason, an estimated cost and a photo search query.

The answer streams from Gemini through the AI SDK, so the first ideas can appear while the rest are still being written.

The budget goes into the prompt as a rule. If the group has set aside an amount for food, the model is told to use exactly that amount and pick places that fit it.

## Let code have the last word

The itinerary is where an LLM can do real damage. It can drop a place you saved, use one twice, or invent one and present it as your choice. The prompt asks it not to. The code makes sure.

Before a plan is stored, a plain function goes through it:

1. Only places you saved can be planned, and each one appears once.
2. A place the model made up is moved to the suggestions for that slot, where you can accept or ignore it.
3. Every day gets its three parts, even if the model skipped one.
4. A saved place that did not fit is listed as left out, so nothing disappears.

The model handles judgement, such as which places are near each other. The rules stay in code, where I can test them.

## Money needs boring code

There is no AI in the expense splitting. Amounts are whole numbers in the smallest unit, so ₹100 split three ways is ₹33.34, ₹33.33 and ₹33.33, and always adds back up to ₹100.

Three decisions shaped the rest:

- **Debts stay between the people who share them.** Some apps reroute payments through a third person to reduce the number of transfers. In Wayfare, every amount traces back to an expense you both know about.
- **The receiver confirms.** You can mark a debt as paid, but the balance changes only when the other person agrees that the money arrived.
- **Currencies convert at that day's rate.** The original amount is kept next to the converted one.

## Pricing that follows the cost

Planning trips and splitting expenses is free. The part that costs me money on every request is the AI, so that is the part that uses credits. New accounts start with 10, and you can [buy more](https://trip.shashwatai.me/refunds). There are no ads.

Charging for AI raises a fairness question: what happens when the model fails? A credit is taken before the call and returned if the answer fails or cannot be used. Identical suggestion requests are served from a cache for 24 hours, and those use no credit.

I wrote more about keeping model spend predictable in [The $0.00085 answer](/blog/llm-cost-guardrails).

## The stack

| Part | Choice |
|---|---|
| App | Next.js, installable as a PWA |
| Database and sign-in | Neon Postgres and Neon Auth |
| AI | Gemini Flash-Lite through the AI SDK |
| Payments | Razorpay |
| Invite emails | Resend |
| Hosting | Vercel |

## What I would tell someone building one

1. Decide what the model is allowed to decide. Put everything else in code.
2. Ask for structured output from the first day.
3. Never charge for an answer the user could not use.
4. Keep AI away from arithmetic that people will argue about.

You can try it at [trip.shashwatai.me](https://trip.shashwatai.me), or read [more about Wayfare](https://trip.shashwatai.me/about). If you plan a trip with it, I would like to hear how it went.
