import type { StarterTemplate } from "@/types";

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: "blank",
    name: "Blank",
    description: "Start from an empty page.",
    themeId: "modern",
    icon: "FileText",
    content: `# Untitled document

Start writing...
`,
  },
  {
    id: "meeting-notes",
    name: "Meeting Notes",
    description: "Agenda, decisions, and action items.",
    themeId: "meeting-notes",
    icon: "Users",
    content: `# Meeting Notes

**Date:** ${new Date().toLocaleDateString()}
**Attendees:** Alice, Bob, Carol

## Agenda

1. Project status
2. Blockers
3. Next steps

## Discussion

:::note[Key takeaway]
Capture the main decisions here.
:::

## Action items

- [ ] Assign owners for open tasks
- [ ] Schedule follow-up
- [x] Share notes with the team

## Decisions

| Decision | Owner | Due |
| --- | --- | --- |
| Ship v1 | Alice | Next Friday |
`,
  },
  {
    id: "technical-spec",
    name: "Technical Spec",
    description: "Architecture and implementation plan.",
    themeId: "technical-docs",
    icon: "Code2",
    content: `# Technical Specification

::toc

## Overview

Describe the problem and the proposed solution.

## Goals

- Clear goal one
- Clear goal two

## Non-goals

- Out of scope item

## Architecture

\`\`\`mermaid
flowchart LR
  Client --> API
  API --> DB[(Database)]
\`\`\`

## API

\`\`\`ts {1,3}
export async function createDocument(input: CreateInput) {
  return db.documents.create(input);
}
\`\`\`

## Risks

:::warning[Risk]
Call out the biggest risks early.
:::
`,
  },
  {
    id: "research-paper",
    name: "Research Paper",
    description: "Abstract, sections, and references.",
    themeId: "research-paper",
    icon: "GraduationCap",
    content: `# Research Title

**Author:** Your Name

## Abstract

A short summary of the paper.

## 1. Introduction

Introduce the research question.

## 2. Method

Describe the approach.

$$
E = mc^2
$$

## 3. Results

Present findings in a table:

| Metric | Value |
| --- | --- |
| Accuracy | 94.2% |
| F1 | 0.91 |

## 4. Conclusion

Summarize contributions.

## References

1. Author A. Title. Journal. 2024.
`,
  },
  {
    id: "resume",
    name: "Resume",
    description: "Clean professional CV layout.",
    themeId: "resume",
    icon: "Briefcase",
    content: `# Jane Doe

**Product Engineer** · jane@example.com · City, Country

## Experience

### Senior Engineer — Acme Corp
*2022 – Present*

- Led delivery of the document platform used by 50k users
- Improved PDF export reliability to 99.9%

### Engineer — Startup Inc
*2019 – 2022*

- Built editor tooling and live preview

## Skills

TypeScript · React · Next.js · Node.js · Postgres

## Education

**B.S. Computer Science** — University Name
`,
  },
  {
    id: "proposal",
    name: "Proposal",
    description: "Client-facing project proposal.",
    themeId: "proposal",
    icon: "Handshake",
    content: `# Project Proposal

## Executive summary

One paragraph that sells the outcome.

## Scope

1. Discovery
2. Design
3. Build
4. Launch

## Timeline

| Phase | Weeks |
| --- | --- |
| Discovery | 1–2 |
| Design | 2–3 |
| Build | 4–8 |
| Launch | 1 |

## Investment

:::important[Next step]
Confirm scope and kickoff date.
:::
`,
  },
  {
    id: "invoice",
    name: "Invoice",
    description: "Simple invoice with line items.",
    themeId: "invoice",
    icon: "Receipt",
    content: `# Invoice #1042

**Bill to:** Acme Corp
**Date:** ${new Date().toLocaleDateString()}
**Due:** Net 30

| Description | Qty | Rate | Amount |
| --- | ---: | ---: | ---: |
| Design & prototyping | 1 | 2,400 | 2,400 |
| Implementation | 1 | 6,800 | 6,800 |
| **Total** |  |  | **9,200** |

Thank you for your business.
`,
  },
  {
    id: "report",
    name: "Business Report",
    description: "Structured report with section breaks.",
    themeId: "report",
    icon: "BarChart3",
    content: `# Quarterly Report

::toc

# Highlights

Key wins this quarter.

# Metrics

| KPI | Target | Actual |
| --- | ---: | ---: |
| Revenue | $1.2M | $1.35M |
| Retention | 92% | 94% |

# Risks & next steps

:::caution[Watch]
Call out risks that need attention.
:::
`,
  },
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Friendly update for your audience.",
    themeId: "newsletter",
    icon: "Mail",
    content: `# This Week at Studio

Welcome back. Here is what shipped.

## Feature spotlight

A short story about the new release.

> Great products feel inevitable in hindsight.

## What’s next

- Ship theme builder
- Improve PDF bookmarks
`,
  },
  {
    id: "api-docs",
    name: "API Docs",
    description: "Endpoint reference starter.",
    themeId: "api-docs",
    icon: "BookOpen",
    content: `# Documents API

## Create document

\`POST /api/documents\`

\`\`\`json
{
  "title": "Untitled",
  "content": "# Hello"
}
\`\`\`

## Response

| Field | Type |
| --- | --- |
| id | string |
| title | string |
| createdAt | number |
`,
  },
];

export function getStarterTemplate(id: string): StarterTemplate | undefined {
  return STARTER_TEMPLATES.find((t) => t.id === id);
}
