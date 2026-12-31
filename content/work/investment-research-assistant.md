---
title: An investment research tool that cut analyst prep time by 25%
short: Investment research tool
org: Sculptor Capital Management
role: AI PM (Data Science)
period: June 2025 to Dec 2025, contract role through Infotron Solutions
order: 2
logo: /assets/images/sculptor-logo.webp
summary: A retrieval-based AI tool that pulls complex financial data into briefings, on a data foundation rebuilt to support it.
stats: 25% | less analyst prep time ;; 30% | faster model iteration ;; 20% | shorter executive decision cycles
tags: RAG, LangChain, Databricks, Financial services
---
## The problem

Before an investment discussion, analysts gather figures and context from many sources and turn them into a briefing. That preparation takes time away from the analysis itself.

A general chatbot does not solve this. In investment research an answer has to come from the firm's own data, and the person reading it has to be able to rely on it.

## My role

I led the roadmap for the tool, and ran requirement sessions with stakeholders to turn what they needed into a prioritized backlog.

## What we changed

- **Retrieval first.** The tool uses retrieval-augmented generation (RAG): it finds the relevant material, then writes from it.
- **The data underneath.** We modernized the data infrastructure on Databricks, which also made it quicker to try and improve models.
- **Dashboards beside the assistant.** Some questions are better answered by a chart, so interactive dashboards shipped alongside the tool.

## The result

Analyst prep time fell by 25%. Models could be iterated 30% faster, and executive decision cycles were 20% shorter.
