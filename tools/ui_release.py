"""Manage immutable Native Federation UI releases in an assembled Pages environment."""
import json
import re
import shutil
from pathlib import Path

RELEASE_ID = re.compile(r"[0-9a-f]{40}-[0-9]+-[0-9]+")


def validate_release_id(release: str) -> str:
    if not RELEASE_ID.fullmatch(release):
        raise ValueError(f"Invalid UI release ID: {release!r}")
    return release


def get_ui_entry(assembled: Path) -> str:
    """Resolve the saved pointer, falling back to the pre-versioning deployment."""
    root = assembled / "remotes" / "lib-ui"
    active = root / "active-release.txt"
    entry = (
        f"releases/{validate_release_id(active.read_text().strip())}/remoteEntry.json"
        if active.is_file()
        else "remoteEntry.json"
    )
    if not (root / entry).is_file():
        raise RuntimeError(f"Missing active lib-ui entry: {entry}")
    return entry


def select_ui_release(assembled: Path, release: str) -> str:
    """Select a retained release without rebuilding or copying its assets."""
    release = validate_release_id(release)
    root = assembled / "remotes" / "lib-ui"
    entry = f"releases/{release}/remoteEntry.json"
    if not (root / entry).is_file():
        raise RuntimeError(f"UI release not found: {release}")
    (root / "active-release.txt").write_text(release + "\n")
    return entry


def publish_ui_release(assembled: Path, artifact: Path, release: str) -> str:
    """Publish a new complete release, or keep the current pointer on non-UI deploys."""
    source = artifact / "lib-ui-remote"
    if not source.is_dir():
        return get_ui_entry(assembled)
    release = validate_release_id(release)
    if not (source / "remoteEntry.json").is_file():
        raise RuntimeError("UI artifact missing remoteEntry.json")
    root = assembled / "remotes" / "lib-ui"
    destination = root / "releases" / release
    if destination.exists():
        raise RuntimeError(f"UI release already exists: {release}")
    # Never remove a retained release or legacy root assets.
    shutil.copytree(source, destination)
    return select_ui_release(assembled, release)


def write_ui_manifests(assembled: Path, entry: str) -> None:
    """Write relative pointers for shell and standalone MFE documents."""
    locations = (
        (assembled / "ui-federation.manifest.json", f"./remotes/lib-ui/{entry}"),
        (assembled / "remotes" / "mfe1" / "ui-federation.manifest.json", f"../lib-ui/{entry}"),
        (assembled / "remotes" / "mfe2" / "ui-federation.manifest.json", f"../lib-ui/{entry}"),
    )
    for path, url in locations:
        path.write_text(json.dumps({"lib-ui": url}, indent=2) + "\n")
