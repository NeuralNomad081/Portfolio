---
type: Article
title: Open Knowledge Format: a wiki your agents can actually trust
description: What Google's OKF v0.2 standardizes, why provenance and staleness matter more than retrieval tricks, and where it fits next to RAG.
date: 2026-12-08
tags: [okf, knowledge, rag, agents]
status: stable
---

Every agent I have shipped hit the same wall sooner or later. The model was fine and retrieval was fine. The problem was the *knowledge*. A runbook was out of date, a metric was defined two different ways, and a table description written by someone who left a year ago was still treated as gospel.

Google's **Open Knowledge Format (OKF)** goes straight at that problem. It is deliberately boring, and boring is the point.

## What OKF actually is

OKF is a convention, not a platform. A *knowledge bundle* is a directory of Markdown files with YAML frontmatter. To quote the spirit of the spec: if you can `cat` a file you can read it, and if you can `git clone` a repo you can ship it.

A minimal concept document looks like this:

```markdown
---
type: Playbook
title: Late shipment triage
description: How to work out why a shipment missed its delivery window.
tags: [logistics, rca]
---

# Steps
1. Check carrier status events for the shipment...
```

The rules that matter:

- **`type` is the only required field.** `title`, `description`, `resource` and `tags` are recommended. Types are not centrally registered, and consumers must tolerate types they don't recognise.
- **The concept ID is just the file path** without `.md`, so `playbooks/late-shipment-triage` is a stable handle that both humans and agents can use.
- **`index.md` and `log.md` are reserved.** An index lists what's in a directory so an agent can see the shape of the bundle before opening anything (*progressive disclosure*). A log is a dated, newest-first history of changes.
- **Links are plain Markdown links.** Bundle-relative paths that start with `/` are recommended because they survive moving files around. Broken links are allowed: they can stand for knowledge that hasn't been written yet.

Fun fact: the blog you're reading is a valid OKF bundle. Every post in it is a Markdown file with `type: Article` in its frontmatter.

## v0.2: the part that makes it worth adopting

v0.1 was "Markdown plus frontmatter". v0.2 adds the fields that answer the questions you actually care about once agents start *writing* the knowledge as well as reading it:

| Question | v0.2 field |
|---|---|
| Where did this come from? | `sources`, with per-source signals such as `author`, `usage_count` and `last_modified` |
| Who wrote it? | `generated: { by, at }` |
| Who checked it? | `verified`: a list of `{ by, at }` events |
| Is it still current? | `status` (`draft` / `stable` / `deprecated`) and `stale_after` |
| Was this number computed the sanctioned way? | `type: Attested Computation` with an executor and a deterministic attester |

Two design choices stand out to me.

**Trust tiers come from data, not vibes.** A concept with no `verified` key is *unverified*. One verified only by agents or processes is *machine-confirmed*. One verified by a `human:<id>` actor is *human-reviewed*. The spec records credibility *signals* rather than a credibility score, because a score is subjective and goes stale.

**Staleness is an absolute timestamp.** `stale_after: 2026-09-23T00:00:00Z` makes "is this stale?" a plain comparison. No relative TTL, and no guessing when the document was read.

## Where it fits next to RAG

OKF is not a retrieval system, and it doesn't replace RAG. I think of the split like this:

- **RAG** finds *evidence* in large, messy, unstructured corpora: tickets, emails, PDFs, telemetry dumps.
- **OKF** holds *curated knowledge*: definitions, playbooks, system descriptions and sanctioned calculations that a team has agreed on.

When I built a production RAG system on Azure, most of the precision gains came from retrieval tuning. But the hardest failures were never retrieval failures. They were cases where the corpus itself disagreed with itself. A bundle with `status`, `verified` and `stale_after` lets an agent *prefer* the human-reviewed, non-stale definition instead of whichever chunk happened to embed closest. You can still embed OKF documents into a vector store. You simply get to filter and rank on trust metadata first.

## How I'd use it in agentic RCA

Root-cause analysis is where this clicks for me. An RCA agent needs three kinds of knowledge:

1. **Systems**: what each data source is, what its fields mean, and how fresh it usually is.
2. **Playbooks**: the investigation steps an experienced engineer would follow.
3. **Metrics**: exactly how a KPI is computed, so the agent doesn't improvise its own SQL.

That third one is precisely what `Attested Computation` is for. Instead of letting the model write a revenue or delay query from scratch, the concept points to the sanctioned computation plus a deterministic attester that checks the result. The LLM reasons, and code vouches for the numbers.

## Practical tips if you're starting a bundle

- **Start with `index.md` files.** They are the cheapest and highest-leverage piece, because agents read them first.
- **Keep secrets and personal data out.** Bundles are plaintext and meant to be shared.
- **Have agents propose changes as pull requests, and have humans approve.** Git already gives you review, history and attribution, and `verified: { by: human:you }` records the sign-off in the document itself.
- **Set `stale_after` on anything operational.** Stale runbooks are worse than none.

OKF won't make a weak model smart. It does make a good model *honest about what it knows*, and that is most of what production needs.

*Reference: the OKF v0.2 specification in Google Cloud's `knowledge-catalog` repository on GitHub.*
