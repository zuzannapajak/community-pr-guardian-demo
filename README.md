# Community PR Guardian

An explainable, rule-based n8n workflow for reviewing public GitHub pull requests.

Community PR Guardian retrieves pull request metadata and changed files through the GitHub API, performs deterministic quality and security checks, calculates an explainable score, and routes the contribution to one of three review outcomes:

- ✅ Ready for Review
- 🟡 Manual Review Recommended
- ❌ Changes Required

The workflow is designed as a triage assistant. It supports human reviewers but does not automatically approve or reject contributions.

## Why I built it

Reviewing community contributions involves more than checking whether code runs. Reviewers need to understand the scope of a change, identify potential security risks, verify documentation and tests, and give contributors feedback that helps them move forward.

I built Community PR Guardian to explore how workflow automation can make this process:

- more consistent;
- easier to audit;
- faster to triage;
- transparent to both reviewers and contributors.

The workflow intentionally uses deterministic checks before any potential AI-generated explanation. Every deduction is connected to a visible rule and evidence.

## Workflow overview

```mermaid
flowchart LR
    A[PR Review Form] --> B[Parse PR URL]
    B --> C[Get PR Metadata]
    C --> D[Get Changed Files]
    D --> E[Analyse Contribution]
    E --> F[Prepare Review Result]
    F --> G{Any Blocking Issues?}

    G -- Yes --> H[Changes Required]
    G -- No --> I{Score At Least 85?}

    I -- Yes --> J[Ready for Review]
    I -- No --> K[Manual Review]
```

## How it works

1. The user submits a public GitHub pull request URL and selects the contribution type.
2. The workflow validates and parses the URL.
3. GitHub API requests retrieve pull request metadata and changed files.
4. A JavaScript rule engine performs deterministic checks.
5. The workflow calculates a score between 0 and 100.
6. The contribution is routed to the appropriate review outcome.
7. An HTML completion screen presents the result, evidence, warnings, and passed checks.

## Current checks

### Pull request quality

- meaningful pull request description;
- pull request size;
- number of changed files;
- availability of patch data;
- presence of test changes;
- presence of documentation changes;
- package metadata changes for new community nodes.

### Security indicators

- possible hardcoded API keys, passwords, tokens, or secrets;
- use of `eval()`;
- credentials included in URL query strings;
- use of potentially risky system process execution;
- changes requiring additional manual inspection.

### Contribution-aware rules

The workflow adjusts selected checks according to the declared contribution type:

- new community node;
- bug fix or feature;
- documentation only.

For example, test changes are not required for a documentation-only contribution.

## Decision model

| Outcome             | Condition                                |
| ------------------- | ---------------------------------------- |
| ❌ Changes Required | At least one blocking issue was detected |
| ✅ Ready for Review | No blockers and score is at least 85     |
| 🟡 Manual Review    | No blockers, but score is below 85       |

The score is intended for triage and prioritisation. It is not a substitute for human code review or a security audit.

## Example results

### Ready for Review

A documentation pull request with:

- a meaningful description;
- no detected security issues;
- a focused scope;
- no missing required tests.

Example result:

```text
Score: 100/100
Decision: Ready for Review
Blocking issues: 0
Warnings: 0
```

### Changes Required

A deliberately unsafe contribution containing:

- a hardcoded API key;
- a credential passed in a query string;
- an `eval()` call;
- no accompanying test changes.

Expected result:

```text
Decision: Changes Required
Blocking issues: 3
Warnings: 1
```

## Design principles

### Deterministic first

Security and quality decisions are based on explicit JavaScript rules rather than an opaque model response.

### Explainable results

Each failed check includes:

- severity;
- title;
- evidence;
- effect on the score.

### Human review remains final

The workflow helps reviewers prioritise and investigate contributions. It does not merge pull requests, approve code, or publish comments automatically.

### Safe demonstration environment

The unsafe examples in this repository are deliberately created for testing the workflow. They must never be used with real credentials or production services.

## Technology

- n8n Cloud
- JavaScript Code nodes
- GitHub REST API
- HTTP Request nodes
- n8n Forms
- conditional routing
- HTML result generation

## Limitations

This project is a prototype and not a complete static-analysis or security-scanning system.

Current limitations include:

- heuristic pattern matching may produce false positives or false negatives;
- only public GitHub pull requests are currently supported;
- GitHub API requests are currently unauthenticated;
- some large or binary file patches may not be available;
- the workflow analyses pull request diffs but does not execute the contributed code;
- dependency vulnerabilities are not currently checked;
- every final decision still requires human review.

## Possible next steps

- authenticated GitHub API access;
- pagination for large pull requests;
- dependency and package metadata validation;
- more detailed n8n community-node conventions;
- reviewer approval before publishing feedback;
- GitHub comment generation;
- audit history and evaluation datasets;
- regression testing against previously reviewed pull requests.

## Disclaimer

This project is an educational workflow automation prototype. Its output should not be treated as a professional security assessment or as sufficient evidence that a contribution is safe to merge.
