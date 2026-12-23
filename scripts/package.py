"""Validate this skills-only package and build an inspected, reproducible ZIP."""
import argparse
import json
from pathlib import Path, PurePosixPath
import re
import stat
import zipfile

from jsonschema import Draft202012Validator
import yaml

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins" / "prompt-advisor"
SCHEMA = ROOT / "schemas" / "plugin.schema.json"
SKILL = "skills/prompt-advisor/SKILL.md"
AGENT = "skills/prompt-advisor/agents/openai.yaml"
EXPECTED = {
    "plugin.json", SKILL, AGENT,
    "skills/prompt-advisor/references/rubric.md",
    "skills/prompt-advisor/references/examples.md",
    "skills/prompt-advisor/references/preferences.md",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def nonblank(value):
    return isinstance(value, str) and bool(value.strip())


def validate(plugin=PLUGIN):
    plugin = Path(plugin)
    entries = list(plugin.rglob("*"))
    require(not plugin.is_symlink(), "Plugin root cannot be a symlink")
    require(not any(p.is_symlink() for p in entries), "Symlinks are forbidden")
    files = {p.relative_to(plugin).as_posix() for p in entries if p.is_file()}
    require(files == EXPECTED, "Unexpected or missing package files: " + str(files ^ EXPECTED))
    allowed_dirs = {str(parent) for name in EXPECTED
                    for parent in PurePosixPath(name).parents if str(parent) != "."}
    require(all(p.relative_to(plugin).as_posix() in allowed_dirs
                for p in entries if p.is_dir()), "Unexpected package directory")
    manifest = json.loads((plugin / "plugin.json").read_text(encoding="utf-8"))
    schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(manifest)
    require(manifest["name"] == plugin.name == "prompt-advisor", "Package name mismatch")
    semver = r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)"
    require(re.fullmatch(semver, manifest.get("version", "")), "Expected stable semantic version")
    extension = manifest["extensions"]["com.openai"]
    require(set(extension) <= {"interface", "review", "publication"},
            "Unexpected extension: this MVP is skills only")
    interface = extension["interface"]
    for field, limit in [("displayName", 30), ("shortDescription", 30), ("longDescription", 4000)]:
        value = interface.get(field)
        require(nonblank(value) and len(value) <= limit, "Invalid " + field)
    require(interface.get("category") == "Productivity", "Unexpected category")
    capabilities = interface.get("capabilities")
    require(isinstance(capabilities, list) and all(nonblank(x) for x in capabilities),
            "Capabilities must be an array of strings")
    prompts = interface.get("defaultPrompt")
    prompts = [prompts] if isinstance(prompts, str) else prompts
    require(isinstance(prompts, list) and 1 <= len(prompts) <= 3, "Invalid default prompts")
    require(all(nonblank(p) and len(p) <= 128 and "\n" not in p and "@" not in p
                for p in prompts), "Invalid default prompt text")
    require(len({" ".join(p.split()) for p in prompts}) == len(prompts), "Duplicate prompts")
    review_prompts = extension.get("review", {}).get("prompts", [])
    require(isinstance(review_prompts, list) and len(review_prompts) <= 20
            and all(nonblank(p) and len(p) <= 4000 for p in review_prompts),
            "Invalid review prompts")
    require(nonblank(extension.get("publication", {}).get("release_notes")), "Missing release notes")
    text = (plugin / SKILL).read_text(encoding="utf-8")
    require(len(text.encode("utf-8")) <= 1024 * 1024, "Skill is too large")
    require(text.startswith("---\n"), "Missing YAML frontmatter")
    parts = text.split("---\n", 2)
    require(len(parts) == 3, "Unclosed YAML frontmatter")
    header = yaml.safe_load(parts[1])
    require(isinstance(header, dict) and header.get("name") == "prompt-advisor"
            and nonblank(header.get("description")), "Invalid skill frontmatter")
    agent = yaml.safe_load((plugin / AGENT).read_text(encoding="utf-8"))
    require(isinstance(agent, dict), "Agent metadata must be an object")
    policy = agent.get("policy", {})
    require(set(policy) == {"allow_implicit_invocation"}
            and policy["allow_implicit_invocation"] is False,
            "Explicit invocation policy must be YAML false")
    for field in ["display_name", "short_description", "default_prompt"]:
        require(nonblank(agent.get("interface", {}).get(field)), "Invalid agent " + field)
    for name in files:
        if name.endswith(".md"):
            document = plugin / name
            for target in re.findall(r"\]\(([^)]+)\)", document.read_text(encoding="utf-8")):
                require(":" not in target and "#" not in target,
                        "Runtime references must be local files: " + target)
                destination = (document.parent / target).resolve()
                require(plugin.resolve() in destination.parents and destination.is_file(),
                        "Missing or escaping reference: " + target)
    return manifest, sorted(files)


def inspect_archive(archive, plugin=PLUGIN):
    manifest, files = validate(plugin)
    expected = {manifest["name"] + "/" + name: (Path(plugin) / name).read_bytes() for name in files}
    with zipfile.ZipFile(archive) as bundle:
        require(len(bundle.namelist()) == len(set(bundle.namelist())), "Duplicate ZIP members")
        require(set(bundle.namelist()) == set(expected), "Unexpected ZIP inventory")
        require(bundle.testzip() is None, "ZIP integrity failure")
        for info in bundle.infolist():
            require(not stat.S_ISLNK(info.external_attr >> 16), "ZIP symlink")
            require(bundle.read(info) == expected[info.filename], "ZIP differs from source")
    return len(files)


def build(plugin=PLUGIN, output_dir=None):
    plugin = Path(plugin)
    manifest, files = validate(plugin)
    output_dir = Path(output_dir) if output_dir else ROOT / "dist"
    require(plugin.resolve() != output_dir.resolve()
            and plugin.resolve() not in output_dir.resolve().parents, "Archive must be outside plugin")
    output_dir.mkdir(parents=True, exist_ok=True)
    archive = output_dir / (manifest["name"] + "-" + manifest["version"] + ".zip")
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as bundle:
        for name in files:
            info = zipfile.ZipInfo(manifest["name"] + "/" + name, (2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            bundle.writestr(info, (plugin / name).read_bytes())
    inspect_archive(archive, plugin)
    return archive


def check_repo():
    validate()
    catalog_path = ROOT / ".agents/plugins/marketplace.json"
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    require(catalog["name"] == "prompt-advisor-dev", "Unexpected marketplace name")
    require(len(catalog["plugins"]) == 1, "Expected one marketplace plugin")
    item = catalog["plugins"][0]
    require(item["name"] == "prompt-advisor" and item["source"] == {
        "source": "local", "path": "./plugins/prompt-advisor"}, "Incorrect marketplace source")
    require(item["policy"] == {"installation": "AVAILABLE", "authentication": "ON_INSTALL"}
            and item["category"] == "Productivity", "Incorrect marketplace policy")
    cases = json.loads((ROOT / "evals/cases.json").read_text(encoding="utf-8"))
    ids = [case["id"] for case in cases]
    require(len(ids) == len(set(ids)) and len(ids) >= 12, "Invalid evaluation case IDs")
    for case in cases:
        require(case["mode"] in {"review-only", "review-and-execute", "not-invoked"}, "Invalid mode")
        require(nonblank(case["prompt"]) and case["expect"] and case["forbid"], "Incomplete case")
    return len(cases)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["check", "build"])
    args = parser.parse_args()
    count = check_repo()
    if args.command == "build":
        print(build())
    else:
        print("Package, local references, marketplace, and %d case definitions validated." % count)
        print("Behavior, host installation, and public submission readiness are not established.")
