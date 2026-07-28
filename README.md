# Community PR Guardian

An explainable, rule-based n8n workflow for automated triage of public GitHub pull requests.

Community PR Guardian retrieves pull request metadata and changed files through the GitHub REST API, performs deterministic quality and security checks, calculates an explainable score, and routes the contribution to one of three review outcomes:

- ✅ Ready for Review
- 🟡 Manual Review Recommended
- ❌ Changes Required

The workflow supports human reviewers but does not automatically approve, reject, merge, or modify pull requests.

![Community PR Guardian workflow](screenshots/workflow-overview.png)

## Why I built it

Reviewing community contributions involves more than checking whether the code runs.

A reviewer also needs to understand the scope of the change, verify whether tests and documentation are present, identify potential security risks, and communicate findings in a way that helps the contributor move forward.

I built Community PR Guardian to explore how n8n can make this process:

- faster to triage;
- more consistent;
- easier to audit;
- transparent to reviewers and contributors;
- safer through explicit human review boundaries.

The workflow uses deterministic JavaScript checks rather than relying on an opaque AI-generated score. Every deduction is connected to a defined rule and supporting evidence.

## Workflow overview

The workflow consists of the following stages:

1. **PR Review Form**  
   Collects a public GitHub pull request URL and contribution type.

2. **Parse PR URL**  
   Validates the URL and extracts the repository owner, repository name, and pull request number.

3. **Get PR Metadata**  
   Retrieves pull request metadata through the GitHub REST API.

4. **Get Changed Files**  
   Retrieves file names, patches, additions, and deletions.

5. **Analyse Contribution**  
   Performs deterministic security, quality, documentation, and test checks.

6. **Prepare Review Result**  
   Generates a reviewer-facing HTML report in a GitHub-inspired dark interface.

7. **Conditional routing**  
   Routes the contribution according to blockers and score.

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
    I -- No --> K[Manual Review Recommended]
```

The exported workflow is available here:

[`workflow/community-pr-guardian.json`](workflow/community-pr-guardian.json)

## Current checks

### Pull request quality

- meaningful pull request description;
- focused pull request size;
- number of changed files;
- availability of patch data;
- presence of test changes;
- presence of documentation changes;
- package metadata changes for new community nodes.

### Security indicators

- possible hardcoded API keys, passwords, tokens, or secrets;
- use of `eval()`;
- credentials included in URL query strings;
- potentially risky system process execution;
- files requiring manual inspection because patch data is unavailable.

### Contribution-aware rules

The workflow adjusts selected checks according to the declared contribution type:

- new community node;
- bug fix or feature;
- documentation only.

For example, test changes are not required for a documentation-only contribution.

## Decision model

| Outcome                      | Condition                                |
| ---------------------------- | ---------------------------------------- |
| ❌ Changes Required          | At least one blocking issue was detected |
| ✅ Ready for Review          | No blockers and score is at least 85     |
| 🟡 Manual Review Recommended | No blockers, but score is below 85       |

The score is intended for triage and prioritisation. It is not a substitute for human code review or a professional security audit.

## Demonstration results

Three pull requests were used to exercise every possible decision path.

### 1. Ready for Review — 100/100

A focused documentation contribution containing:

- a meaningful pull request description;
- no required test changes;
- no detected security indicators;
- a small and reviewable scope.

The workflow detected no blockers or warnings and routed the contribution to **Ready for Review**.

![Ready for Review result](screenshots/ready-for-review.png)

### 2. Manual Review Recommended — 80/100

A safe code contribution containing:

- no blocking security findings;
- a pull request description below the expected threshold;
- no accompanying test changes.

The workflow deducted:

- 8 points for the short pull request description;
- 12 points for missing test changes.

The contribution was routed to **Manual Review Recommended**.

![Manual Review result](screenshots/manual-review.png)

### 3. Changes Required — 8/100

A deliberately unsafe demonstration contribution containing:

- a hardcoded API credential;
- a credential included in a URL query string;
- dynamic code execution through `eval()`;
- no accompanying test changes.

The workflow correctly detected three blocking issues and one warning.

The score was calculated as:

```text
100
- 30 possible hardcoded credential
- 25 use of eval()
- 25 credential included in URL
- 12 missing test changes
= 8/100
```

The contribution was routed to **Changes Required**.

![Changes Required result](screenshots/changes-required.png)

## Results summary

| Scenario                   | Blockers | Warnings |   Score | Decision                  |
| -------------------------- | -------: | -------: | ------: | ------------------------- |
| Documentation contribution |        0 |        0 | 100/100 | Ready for Review          |
| Safe change without tests  |        0 |        2 |  80/100 | Manual Review Recommended |
| Deliberately unsafe change |        3 |        1 |   8/100 | Changes Required          |

## Design principles

### Deterministic first

Security and quality findings are based on explicit JavaScript rules rather than an opaque model response.

### Explainable scoring

Every failed check includes:

- severity;
- finding title;
- supporting evidence;
- a defined score deduction.

### Human review remains final

The workflow assists with triage and investigation. It does not:

- approve pull requests;
- merge code;
- publish automated review comments;
- replace a security audit;
- make irreversible repository changes.

### Safe demonstration environment

The unsafe pull request in this repository was deliberately created to test the workflow.

It contains no real credentials and does not communicate with production services.

### Reviewer-focused output

The final report uses a GitHub-inspired dark interface and presents:

- review status;
- score;
- number of blockers;
- number of warnings;
- changed files and lines;
- individual findings;
- supporting evidence;
- passed checks;
- a direct link to the pull request.

## Technology

- n8n Cloud;
- JavaScript Code nodes;
- GitHub REST API;
- HTTP Request nodes;
- n8n Forms;
- conditional routing;
- HTML report generation;
- Git and GitHub pull request workflows.

## Repository structure

```text
community-pr-guardian-demo/
├── README.md
├── src/
│   └── example-node.js
├── tests/
│   └── example-node.test.js
├── workflow/
│   └── community-pr-guardian.json
└── screenshots/
    ├── workflow-overview.png
    ├── ready-for-review.png
    ├── manual-review.png
    └── changes-required.png
```

## Importing the workflow

1. Download [`community-pr-guardian.json`](workflow/community-pr-guardian.json).
2. Open n8n.
3. Open the workflow editor.
4. Select **Import from File**.
5. Choose the downloaded JSON file.
6. Review the HTTP Request nodes and form settings.
7. Run the workflow in test mode before publishing it.

The current version analyses public GitHub pull requests without authentication.

## Using the workflow

1. Open the n8n form.
2. Enter a public GitHub pull request URL.
3. Select the contribution type:
   - New community node
   - Bug fix / feature
   - Documentation only
4. Run the review.
5. Inspect the generated score, findings, and routing decision.
6. Open the original pull request through the link included in the report.

## Limitations

This project is a prototype and not a complete static-analysis or security-scanning system.

Current limitations include:

- heuristic matching may produce false positives or false negatives;
- only public GitHub pull requests are currently supported;
- GitHub API requests are currently unauthenticated;
- large pull requests may require pagination;
- binary files and some large patches may not be available through the API;
- the workflow analyses diffs but does not execute contributed code;
- dependency vulnerabilities are not currently checked;
- repository-specific contribution rules are not yet configurable;
- final decisions still require human review.

## Possible next steps

- authenticated GitHub API access;
- pagination for large pull requests;
- dependency and package metadata validation;
- configurable repository-specific review rules;
- more detailed n8n community-node conventions;
- human approval before publishing feedback;
- optional GitHub review comment generation;
- audit history and persistent review records;
- evaluation datasets for regression testing;
- detection of false positives based on reviewer feedback;
- AI-assisted wording of feedback after deterministic checks are complete.

## Disclaimer

Community PR Guardian is an educational workflow automation prototype.

Its output should not be treated as a professional security assessment or as sufficient evidence that a contribution is safe to merge.
