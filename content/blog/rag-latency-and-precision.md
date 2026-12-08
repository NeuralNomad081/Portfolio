---
type: Article
title: Faster and more accurate RAG: the retrieval levers that move both
description: A practical playbook for cutting RAG latency and raising answer precision at the same time, from tuning a production system on Azure.
date: 2026-12-08
tags: [rag, performance, latency, vector-search, azure]
status: stable
---

People usually treat latency and quality as a trade-off: a bigger model means better answers and slower responses. In retrieval-augmented generation, that framing misses where the time and the errors actually come from. On a production RAG system I led on Azure, **tuning vector retrieval cut inference latency by 15% and lifted answer precision by 25%**. Both moved in the right direction because both were caused by the same thing: *the model was being handed too much of the wrong context.*

This is the playbook I work through, roughly in order of payoff.

## 1. Measure each stage separately

"The RAG is slow" isn't a diagnosis. Break every request into spans:

1. Query embedding
2. Vector search, plus filters
3. Reranking, if you have it
4. Prompt assembly
5. Model time to first token, then generation

Log the **number of chunks and the tokens of context** with every request. In my experience, context size is the single best predictor of both latency and hallucination. It's also the lever you control most directly.

## 2. Fix chunking before touching the model

Bad chunks are the root of most precision problems:

- **Chunk on structure, not character counts.** Split on headings, sections and table boundaries. A chunk that starts mid-sentence retrieves badly and reads worse.
- **Carry context into the chunk.** Prepend the document title and section path. "Refund policy › EU customers › Timelines" embeds very differently from a bare paragraph.
- **Deduplicate.** Near-identical boilerplate across documents crowds out the chunk you actually needed.

## 3. Retrieve wider, then send narrower

The pattern that improves both metrics at once:

- Retrieve a **generous candidate set** cheaply, because vector search is fast.
- **Rerank** the candidates against the query.
- Send the model only the **top few** that pass a relevance threshold.

Fewer, better chunks mean fewer prompt tokens. That means faster prefill and a lower bill, and a model that isn't distracted by near-misses. Tune `top_k` and the threshold on an evaluation set, never by eye.

## 4. Use metadata filters aggressively

If the question is about a product, region or date range, **filter first, search second**. Pre-filtering shrinks the search space, which cuts latency, and removes semantically similar but irrelevant documents, which improves precision. It's the cheapest win in this list and the one teams most often skip.

## 5. Hybrid search for exact terms

Embeddings are bad at SKUs, error codes, IDs and acronyms. Combine keyword (BM25-style) and vector scores so `ERR-4012` retrieves the doc that literally contains `ERR-4012`. Precision gains here are often dramatic on technical corpora.

## 6. Cache what repeats

- **Embedding cache** for repeated or popular queries.
- **Retrieval cache** keyed on the normalised query plus filters, with a short TTL.
- **Prompt caching** at the provider for the stable prefix (system prompt and instructions) where it's supported.

## 7. Garbage in, garbage retrieved

Retrieval tuning has a ceiling set by the data. On the same engagement, I built data-cleaning pipelines that made the underlying data **60% more reliable** for downstream analytics. The RAG work benefited from the same discipline: normalised formats, removed duplicates, and dropped dead documents. Precision you lose at ingestion can't be recovered at query time.

## 8. Evaluate like you mean it

Keep a fixed evaluation set of real questions with known-good sources, and track:

- **Retrieval:** did the right chunk appear in the top *k*? (recall@k, MRR)
- **Answer:** is it correct, and is it grounded in the retrieved text?
- **Latency:** p50 *and* p95. Tail latency is what users remember.

Every change in this list should show up as a delta on that set. If it doesn't, revert it.

## The takeaway

Most RAG latency isn't the model being slow. It's the model reading more than it needs. Most RAG errors aren't the model being dumb. They're the model being shown the wrong thing. Fix retrieval and you usually fix both.
