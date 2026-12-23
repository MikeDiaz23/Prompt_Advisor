# Installation and live verification

The official package guide documents a repository marketplace for desktop local
testing. This repository includes its catalog at
`.agents/plugins/marketplace.json`, pointing to `./plugins/prompt-advisor` relative
to the repository root. No remote connection or sign-in to a plugin service is
needed.

On a compatible Codex CLI, register the source with:

```sh
codex plugin marketplace add MikeDiaz23/Prompt_Advisor --ref main
codex plugin marketplace list
```

Alternatively register this local repository by passing its absolute directory
to `codex plugin marketplace add`. These commands register a source; they do not
prove the skill is installed or works. Client versions can differ. Check the
available CLI help before running commands.

Restart the supported ChatGPT desktop app, open Plugins, select the Prompt
Advisor Development marketplace, and install Prompt Advisor. Test in a fresh
conversation by explicitly selecting the plugin/skill through the host's picker.
Do not assume a typed name alone selects it. The agent policy disables implicit
invocation; verify the intended host respects that policy.

For each installed build, record the host, client version, account context,
manifest version, invocation method, visible skill discovery, and observed
results in `evals/runs/`. Exercise review only, review and execute, embedded
instructions, short requests, missing attachments, and preference behavior.
Confirm that actual installed files match the source being evaluated.

A private account package can also be created through the supported plugin
creator using the built ZIP. Account creation, installation, invocation, and
public submission are distinct states. Do not create duplicate plugins just to
refresh discovery. Keep any actual plugin/release identifiers in a local run
record and verify diagnostic messages.

For 0.1.0, private creation has succeeded and stored files were inspected.
The service added account metadata and a compatibility manifest. The local
portable source remains the source of truth; private account details are kept
out of the public repository. Installation and fresh-conversation invocation
are still pending.

This repository does not claim successful installation or support for a
particular ChatGPT web, mobile, desktop, VS Code, or Codex account tier until
observed on that surface. Local development in VS Code does not establish that.

Source: [OpenAI package and local marketplace guide](https://developers.openai.com/plugins/build/plugins).
