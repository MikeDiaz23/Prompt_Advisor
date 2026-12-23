# Platform evidence and boundaries

Documentation checked December 23, 2026. These are documented capabilities,
not evidence of a successful installation in this account.

| Topic | Documented guidance | Implementation |
| --- | --- | --- |
| Skills-only architecture | Skills can supply a workflow using existing host capabilities | One skill; no MCP server |
| Portable packaging | Root `plugin.json`, Agent Plugins 1.0 schema; fixed `skills/` discovery | Portable manifest under `plugins/prompt-advisor/` |
| Presentation | OpenAI settings belong under `extensions.com.openai` | Working name, subtitle, category, example prompts |
| Local testing | Repository marketplace; surface availability varies | Repo catalog; installation pending |
| Invocation | Skill agent metadata supports explicit invocation policy | `allow_implicit_invocation: false`; host behavior pending |
| Hooks | Public directory excludes lifecycle hooks | No hooks |
| Submission | Upload, checks, review, and publication are distinct | None performed |
| Persistence | No native memory integration has been verified here | Session context and optional portable summary only |

Sources:

- [Plugin architecture](https://developers.openai.com/plugins/concepts/plugins)
- [Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [Build skills](https://developers.openai.com/plugins/build/skills)
- [Upload and submit](https://developers.openai.com/plugins/deploy/submission)
- [Portable manifest schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)

The portable schema leaves client extension semantics to the client. Local
validation adds selected OpenAI component checks based on the current packaging
guidance; it does not replace portal validation or skill scans. Generic legacy
examples showing top-level `skills` are not used in the new portable manifest.

The plugin cannot read unavailable chats or hidden reasoning, meter account
balances, guarantee savings, or make unsupported tools available. A skill is
reusable instructions, not an independent memory database or model fine-tuning.
