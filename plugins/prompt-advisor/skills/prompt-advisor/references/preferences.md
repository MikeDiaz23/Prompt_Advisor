# Portable preferences

Adapt to explicit feedback within available conversation context. Across
conversations, use only preferences actually supplied by supported host context.
Do not assume the plugin can access or write native memory or update its files.

If asked for continuity, offer a short user-editable summary containing only
confirmed, relevant preferences. Separate general preferences from project facts.
Do not infer sensitive characteristics, copy entire prompts, retain secrets, or
claim acceptance of a rewrite establishes a universal preference.

Example format, populated only when those facts are confirmed:

```text
Prompt Advisor preferences — user editable
General: Prefer concise prose. Preserve deliberate acronyms.
Clarification: Ask about blocking ambiguity; state low-risk assumptions briefly.
Project: [Only confirmed project constraints; label the project.]
```

Tell the user they can edit this and retain it in supported project instructions
or paste it into a later conversation. Generating this text does not save it.
If a supported memory interface exists, use it only under applicable user
authorization and report success only after confirmation. Never invent one.

Current instructions override a conflicting summary. If a user mentions prior
preferences that are absent, say they are unavailable and ask for only the
preference needed now. Do not require a profile before doing useful work.
