# Manifest schema snapshot

`plugin.schema.json` was downloaded from
https://agent-plugins.org/schemas/1.0.0/plugin.schema.json on December 23, 2026.
It identifies itself as Agent Plugins 1.0.0 and uses JSON Schema 2020-12.
The local validator reads this file without network access.

The schema validates portable structure, not OpenAI extension semantics or
public directory readiness. Selected MVP constraints are checked separately in
`scripts/package.py`. Reverify upstream guidance before release.
