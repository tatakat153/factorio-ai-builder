"""The version string is duplicated in four places; keep them from drifting."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _mod_version():
    return json.loads((ROOT / "mod/factorio-ai-builder/info.json").read_text())["version"]


def _plugin_version():
    return json.loads((ROOT / "plugins/ai-builder-hana/manifest.json").read_text())["version"]


def _bridge_version():
    source = (ROOT / "bridge/main.py").read_text()
    match = re.search(r'version="([^"]+)"', source)
    assert match, "bridge/main.py no longer declares a version"
    return match.group(1)


def _readme_version():
    text = (ROOT / "README.md").read_text()
    match = re.search(r"\*\*版本\*\*:\s*(\S+)", text)
    assert match, "README.md no longer declares a version"
    return match.group(1)


def test_versions_match():
    versions = {
        "mod": _mod_version(),
        "plugin": _plugin_version(),
        "bridge": _bridge_version(),
        "readme": _readme_version(),
    }
    assert len(set(versions.values())) == 1, versions


def test_plugin_tools_exist():
    """Every tool referenced by a profile must have a module."""
    manifest = json.loads((ROOT / "plugins/ai-builder-hana/manifest.json").read_text())
    tools_dir = ROOT / "plugins/ai-builder-hana/tools"
    existing = {p.stem for p in tools_dir.glob("*.js")}

    referenced = set()
    for profile in manifest["hanaMetadata"]["profiles"].values():
        referenced.update(profile["tools"])

    missing = referenced - existing
    assert not missing, f"profiles reference missing tools: {sorted(missing)}"


def test_no_orphaned_tools():
    """Every tool module should be reachable from at least one profile."""
    manifest = json.loads((ROOT / "plugins/ai-builder-hana/manifest.json").read_text())
    tools_dir = ROOT / "plugins/ai-builder-hana/tools"
    existing = {p.stem for p in tools_dir.glob("*.js")}

    referenced = set()
    for profile in manifest["hanaMetadata"]["profiles"].values():
        referenced.update(profile["tools"])

    orphaned = existing - referenced
    assert not orphaned, f"tools not exposed by any profile: {sorted(orphaned)}"
