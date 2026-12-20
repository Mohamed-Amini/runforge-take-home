# AI usage

I used DeepSeek V4.1 Flash 1214 High in DeepSeek Harness for the TypeScript model, fixtures, and details draft. Gemini Helium Medium in Antigravity reviewed the mobile layout and semantic HTML. Claude Sonnet 5.5 Medium reviewed state, retries, and TypeScript. Claude Opus 5.5 Medium contributed to a preliminary correctness review. Codex GPT-6.2-sol integrated the drafts, completed the implementation, and ran the build and browser checks.

## Examples of prompts

1. Draft a Run type and a case-insensitive filter that combines name or repository search with the selected status. I provided the assignment's behavior and later pasted the exact data contract.
2. Give two keyboard or semantic HTML rules and a concrete 360 px test for long repository names and logs. I provided a summary of the planned dashboard and its required interactions.
3. Review a Promise-based run list for React and TypeScript correctness. I specified that duration and result are optional, and that search and status must work together.

## Correction

DeepSeek's initial type used `passed` and `durationMs`, and omitted `branch` and `createdAt`. Comparing the draft with the assignment exposed the mismatch. The implemented model uses `succeeded`, `durationSeconds`, and both missing fields. A browser test checks that a zero-second duration appears as `0s`.
