
# CodeCourt — Online Coding Practice and Assessment Platform

## 1. Project Overview

Build a deployed full-stack product where anyone can practise programming and organisations can run private, timed coding assessments.

A candidate should be able to use one account to solve a public problem today and take an employer’s invitation-only test tomorrow. An organisation should be able to run the entire assessment, from writing its first question to releasing results, through the product.

The central requirement is a working judge. When a candidate submits code, the platform must execute that submission in the selected language and evaluate it against the question author's visible and hidden test cases.

A reviewer must be able to create a fresh question after deployment and see its cases determine the outcome.

Use your own interface, wording, and original or appropriately licensed practice problems. You choose the stack, architecture, execution service, and hosting.

Your submission will be assessed on observable behaviour and the decisions you can explain.

## 2. Users and Access

| User | Responsibilities |
|---|---|
| Candidate | Browse public problems, practise, accept assessment invitations, complete attempts, and see their own submission history and released results. |
| Organisation administrator | Set up an organisation workspace, invite staff, assign responsibilities, manage assessments and candidates, and control result release. |
| Question author or test setter | Maintain the organisation's private question bank, write and validate test cases, assemble assessments, and preview the candidate experience. |
| Assessment reviewer | Review attempts for assigned assessments, inspect submitted code and judging results, examine integrity events, and record review notes. |
| Platform administrator | Manage organisations and accounts, curate the public practice catalogue, and investigate problems affecting the judging service. |

A small organisation may give one person several responsibilities. Demonstrate the permissions with separate accounts.

Each organisation owns its private questions, tests, invitations, and results. A candidate's activity with one employer and their personal practice history stay outside another employer's workspace.

## 3. Public Coding Practice

Provide a searchable catalogue with:

- Topic filters
- Difficulty filters
- Completion filters

Show enough information for a candidate to choose their next problem.

Each problem needs:

- Clear task description
- Input and output format
- Constraints
- Worked examples

The workspace should include:

- Language selector
- Code editor
- Run controls
- Results

Support at least two programming languages end to end and identify their available versions.

Let candidates:

1. Run examples.
2. Try their own input.
3. Submit a solution for judging.
4. Revisit earlier submissions.

Preserve their source code, selected language, verdict, and submission time.

Show attempted and solved problems on the candidate dashboard.

A problem counts as solved when a submission passes the complete suite.

Keep private assessment questions out of catalogue pages, public search, and practice history.

## 4. Organisation Question Bank

An author must be able to:

- Create a question.
- Preview a question.
- Revise a question.
- Retire a question.

Capture:

- Title
- Statement
- Constraints
- Input and output conventions
- Difficulty
- Topic tags
- Supported languages
- Test suite

Starter code is optional.

### Test Case Types

| Case type | What the author supplies | What the candidate sees |
|---|---|---|
| Visible case | Input and expected output, with an optional explanation. | Input, expected output, their output, and the outcome when run. |
| Hidden case | Private input and expected output for boundaries, unusual inputs, or larger workloads within the published constraints. | Only the permitted verdict or aggregate result. |

Keep hidden inputs, expected outputs, and execution output private, including in error messages and candidate-facing responses.

Require at least:

- One visible case.
- One hidden case.

Before a question can be published.

Explain how output is compared, including whitespace handling.

Give authors a way to try:

- A known-good solution.
- A deliberately incomplete solution.

Against the full suite before publishing.

A later edit to the question bank must preserve the statement, cases, and scoring rules used in an already published assessment.

## 5. Assessment Creation and Invitations

An organisation should be able to do the following from its workspace.

### Assessment Creation

Create a draft with:

- Title
- Instructions
- Opening time
- Closing time
- Attempt duration
- Allowed languages

### Question Configuration

- Select questions.
- Order questions.
- Assign marks.
- Review total marks.
- Catch incompatible settings before publication, including a question with no permitted language.

### Assessment Configuration

- Configure integrity controls.
- Decide what results candidates may see after the test.
- Preview the complete assessment as a candidate.

### Publication and Invitations

- Publish assessments.
- Invite named candidates.
- Show who is invited, in progress, finished, or absent after closing.

### Results

Release results when judging and review are complete.

Preserve past attempts when an assessment is archived.

Invitations must grant access only to the intended candidate and assessment.

Handle:

- Duplicate invitations.
- Revoked invitations before start.
- Early access.
- Late arrivals.

A sign-in flow should return the candidate to the invitation they opened.

## 6. Candidate Test Experience

### Before Starting

Show:

- Organisation
- Assessment window with time zone
- Duration
- Question count
- Marks
- Languages
- Scoring policy
- Integrity settings

The candidate explicitly starts the attempt.

Opening an invitation or reading the instructions does not consume time.

### During the Test

Show:

- Remaining time
- Question navigation
- Marks
- Each question's draft status
- Each question's submission status

Candidates can switch questions, edit, run, and resubmit until the deadline.

Distinguish a saved draft from code submitted for marking.

A refresh or reconnect should restore:

- Same attempt
- Saved work
- Original deadline

Make unsaved changes visible during a connection loss.

### Finishing

Use the earlier of:

1. The candidate's duration limit.
2. The assessment closing time.

Warn candidates before they finish manually, especially if they have unsubmitted edits.

On expiry, close the attempt automatically, including when the browser is closed.

Count eligible submissions received before the deadline even if judging completes later.

A second tab, repeated click, or device clock change must not extend the attempt or reopen it.

### After Finishing

Provide a receipt with:

- Completion time
- Submission status by question
- Result availability

A candidate waiting for judging or publication should be able to return later.

## 7. Running, Submitting, and Scoring

| Action | Required behaviour |
|---|---|
| Run examples | Execute the current code against visible cases and show the comparison. Runs carry no marks. |
| Run custom input | Execute the current code on candidate-supplied input and show output or a useful error. Custom runs carry no marks. |
| Submit a question | Record the submitted source and language, evaluate all author-supplied visible and hidden cases, and display progress until judging finishes. |
| Finish assessment | Lock the attempt and calculate the total from the counting submission for each question. Preserve earlier submissions for review. |

### Scoring Rule

Use a simple, published scoring rule for the core assignment.

Award each question's marks in proportion to the number of its cases passed, with equal weight per case.

Count the highest-scoring eligible submission per question.

Unsubmitted questions receive zero.

Keep full precision until the total is calculated and state how the displayed score is rounded.

### Scoring Example

A 20-mark question has:

- Two visible cases.
- Three hidden cases.
- Five total cases.

Passing both visible cases and one hidden case earns 12 marks.

If a later submission passes only two cases, the question still contributes 12.

Reviewers should be able to trace that figure back to the counting submission.

### Verdicts

Distinguish:

- Queued or running submissions.
- Accepted solutions.
- Wrong answers.
- Compilation or syntax errors.
- Runtime errors.
- Exceeded execution limits.

Set and disclose execution limits.

Candidate programs must run within bounded resources and be isolated from other users' work, platform data, and credentials.

A judging-service failure must have a recoverable status.

Retrying a failed evaluation must preserve the original submission and its deadline eligibility.

## 8. Integrity Controls

Let the organisation configure these options per assessment and preview the candidate notice.

### Clipboard Policy

Allow normal editing or restrict copy, cut, and paste within the assessment editor.

Explain the restriction before the test and give clear feedback when it applies.

### Leaving the Assessment Tab

Offer an option to record when the assessment loses visibility and when the candidate returns.

Show a warning on return if configured.

Describe this as detection within the assessment page.

Candidates retain control of their browser.

### Review

Give authorised reviewers a timestamped event history with the active question where available.

A reviewer can record context and a conclusion.

An observed event alone must never change the coding score or automatically label the candidate as having cheated.

Keep these controls off in public practice.

Demonstrate:

- An assessment with controls enabled.
- An assessment with controls disabled.

## 9. Results and Platform Operations

### Organisation Results

Provide a roster with:

- Invitation status
- Attempt status
- Score
- Review status

Let a reviewer open an attempt and:

- Inspect source code and language for each submission.
- See the case outcomes.
- Identify the counting submission.
- View integrity events.
- Record internal notes.

Keep internal notes private.

Show pending evaluations explicitly so an incomplete total cannot be mistaken for a final result.

### Candidate Results

Once released, show:

- Total score
- Maximum marks
- Permitted question-level feedback

Hidden cases remain private after release.

Practice results remain available independently of an organisation's release policy.

### Product Administration

Provide an operational view of:

- Organisations
- Accounts
- Public problems
- Judging activity

An administrator should be able to:

- Publish or retire a practice problem.
- Locate a stalled or failed evaluation.
- Initiate recovery.
- Record significant administrative actions with the actor, time, and reason where relevant.

## 10. Live Acceptance Scenarios

### Scenario 1: Fresh Question

As an author:

1. Create a question whose examples use positive numbers and whose stated input range also allows zero.
2. Add a hidden zero case.
3. Submit one solution that fails on zero.
4. Submit another solution that handles zero.
5. Check both scores and the candidate's view of the hidden result.

### Scenario 2: Full Hiring Test

1. Publish a two-question assessment.
2. Invite a candidate.
3. Submit twice on one question.
4. Leave the other as a draft.
5. Finish, review, and release.
6. Trace the candidate's final score to the correct submission.

### Scenario 3: Interrupted Attempt

1. Refresh midway.
2. Sign back in.
3. Leave a short attempt to expire.
4. Verify that saved work returns.
5. Verify that the timer continues.
6. Verify that a late submission is refused.

### Scenario 4: Organisation Boundaries

1. Sign in as staff from a second organisation.
2. Try opening the first organisation's private question by direct link.
3. Try opening the first organisation's report by direct link.
4. Verify that both remain inaccessible.

### Scenario 5: Integrity Review

1. Enable monitoring.
2. Leave the assessment tab and return.
3. Try pasting into a restricted editor.
4. Check candidate feedback.
5. Check the reviewer timeline for the tab event.
6. Verify that marks remain unchanged.

### Scenario 6: Historical Accuracy

1. Complete an assessment.
2. Edit a bank question after the assessment has been completed.
3. Reopen the old report.
4. Verify that the original question, score, and supporting results are intact.

## 11. Deployment and Submission

Deliver a publicly accessible application with:

- Working frontend.
- Working backend.
- Persistent data.
- Live code evaluation.

Reviewers must be able to author a problem and judge fresh submissions without local setup or manual database changes.

### Required Deliverables

#### 1. Live Links and Demo Access

Provide access for:

- Candidate.
- Organisation administrator.
- Author.
- Reviewer.
- Platform administrator.
- Staff member from a second organisation.

Identify any accounts with combined roles.

#### 2. Seeded Data

Include:

- Public practice problems.
- Private organisation questions.
- An invitation ready to start.
- Completed attempts with full marks.
- Completed attempts with partial marks.
- Completed attempts with zero marks.
- A short-duration assessment for testing expiry.

#### 3. README

Cover:

- Product flows.
- Supported languages.
- Judging rules.
- Scoring rules.
- Role permissions.
- Deployment.
- Known limitations.
- Main design decisions and trade-offs.

#### 4. Test Evidence

Cover:

- Judging in each supported language.
- Hidden-case privacy.
- Score calculation.
- Timing.
- Organisation boundaries.
- Recovery from a judging failure.

## 12. Evaluation Focus

| Area | What a strong submission demonstrates |
|---|---|
| Product completeness | A new question can go from authoring to a released candidate result. Public practice also works independently. |
| Judging correctness | Different programs receive reproducible verdicts, partial credit is accurate, and hidden cases stay private. |
| Reliability | Concurrent candidates, retries, refreshes, and deadlines produce consistent attempts and results. |
| Usability | Candidates can tell what is saved, submitted, judged, and counted. Staff can identify who or what needs attention. |
| Engineering quality | Clear responsibility across the frontend, backend, and judge, enforceable permissions, maintainable code, and meaningful tests. |

## 13. Optional Later Phase — AI Assistance and Plagiarism Review

These extensions are outside the core submission.

Choose one only after the complete assessment workflow works.

### Similarity Review

Compare submissions within an assessment, highlight matching passages side by side, and account for shared starter code and common short solutions.

Let a reviewer dismiss or investigate a match and record their reasoning.

### AI-Assisted Authoring

Suggest edge cases or clarify a question statement.

An author must inspect and approve proposed inputs and expected outputs before publication.

### AI-Enabled Assessments

Let an organisation explicitly allow an assistant for selected tests.

Disclose what help is permitted, keep assistance history available for authorised review, and grade the submitted program using the same published test cases and scoring rule.

## Final Goal

A successful core submission ends with a simple demonstration.

An organisation writes an original problem, a candidate solves it under test conditions, and a reviewer can explain exactly why the candidate earned their marks.
