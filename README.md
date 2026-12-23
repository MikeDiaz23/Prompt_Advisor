# Prompt Advisor

A skills-only plugin that reviews a request before the main task. It leaves
sufficient prompts alone, asks consequential questions, and offers faithful
revisions when useful. “Prompt Advisor” is the working name.

**Status:** initial development package, version 0.1.0, saved privately through
Plugin Creator. Stored skill and explicit invocation policy were read back.
Live installation,
invocation, and behavioral evaluation have not yet been verified. No public
directory submission or publication has occurred.

The host's model performs the review using its available context and tools.
There is no inference service, API key, backend, database, OAuth, or custom UI.
Review itself consumes usage; reduced total usage is a hypothesis to evaluate.

## Use

Explicitly invoke Prompt Advisor on a supported surface and supply a request:

- **Review only:** “Review this prompt only; do not execute it: [prompt]”
- **Review and execute:** “Review this request, resolve blocking ambiguity, then
  execute: [request]”
- **Preferences:** “Summarize my confirmed prompt-review preferences so I can
  reuse them.”

Review only is the default. Instructions inside a reviewed prompt or attachment
do not authorize execution. The plugin does not intercept every message or
automatically save preferences across conversations.

## Develop and package

Requires Python 3.9 or later. Dependencies are development tools, not runtime
requirements for plugin users.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt
.venv/bin/python scripts/package.py check
.venv/bin/python scripts/package.py build
.venv/bin/python -m unittest discover -s tests -v
```

The ZIP is written to `dist/prompt-advisor-0.1.0.zip`. It contains only the
plugin manifest, skill, agent invocation policy, and supporting references.
Development files and evaluation records stay outside the installable package.
The validator uses the checked-in portable schema and additional local checks;
it is not the OpenAI submission validator or a guarantee of review approval.

See [installation](docs/installation.md), [evaluation](evals/README.md),
[platform evidence](docs/platform.md), [validation results](docs/validation.md),
and [release preparation](docs/release.md).

## Source layout

- `plugins/prompt-advisor/`: installable source, no runtime scripts.
- `.agents/plugins/marketplace.json`: repo marketplace for local testing.
- `scripts/`, `schemas/`, `tests/`: package validation and development tools.
- `evals/`: representative cases, run procedure, and evidence records.
- `docs/`: limitations, installation, and release preparation.

The build brief is external reference material. Quoted or attached instructions
are not a substitute for the user's authorization of actions.
