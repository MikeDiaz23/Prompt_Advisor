# Development validation — December 23, 2026

For source package 0.1.0:

- Portable manifest validated against the downloaded Agent Plugins 1.0 schema.
- Skill frontmatter and agent metadata parsed with PyYAML; explicit invocation
  policy is boolean false.
- Local reference targets, marketplace source, listing text lengths, and all
  18 behavioral case definitions checked.
- ZIP rebuilt and inspected: six source files, with no development artifacts,
  MCP configuration, hooks, symlinks, or unrelated files.
- Seven automated package tests passed: reproducible archive/source equality,
  unexpected file rejection, symlink rejection, reference escape rejection,
  incompatible manifest field rejection, policy type checking, and ZIP inventory.
- Private account creation succeeded. Stored skill and agent policy were read
  back; the service added a compatibility manifest and account author metadata.
  These private generated files are not copied into the public repository.

Not verified: actual installation and activation in a fresh host conversation,
review behavior, semantic rewrite fidelity, session adaptation, native memory,
cross-session persistence, latency, or total usage savings. All 18 behavioral
case results remain Not run. Package creation is not a passed behavioral test.

No public directory draft, submission, approval, or publication was performed.
