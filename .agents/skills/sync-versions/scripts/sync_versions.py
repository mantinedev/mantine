#!/usr/bin/env python3
import argparse
import ast
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

REPO = "mantinedev/mantine"
VERSIONS_FILE = Path("packages/@mantinex/mantine-meta/src/versions.ts")
MIN_MAJOR = 7


def published_releases():
    pages = subprocess.check_output(
        ["gh", "api", "--paginate", "--slurp", f"repos/{REPO}/releases?per_page=100"],
        text=True,
    )
    for page in json.loads(pages):
        for release in page:
            if release.get("draft") or release.get("prerelease"):
                continue
            tag = release["tag_name"]
            match = re.fullmatch(r"v?(\d+)\.(\d+)\.(\d+)", tag)
            if match and int(match[1]) >= MIN_MAJOR and release.get("published_at"):
                date = datetime.fromisoformat(release["published_at"].replace("Z", "+00:00"))
                yield tuple(map(int, match.groups())), tag, f"{date:%B} {date.day}, {date.year}"


def version_key(entry):
    return tuple(map(int, entry["version"].split(".")))


def render(versions):
    lines = ["["]
    for entry in versions:
        lines.append("  {")
        for field in ("version", "date", "github", "link"):
            lines.append(f"    {field}: {entry[field]!r},")
        if entry["patches"]:
            lines.append("    patches: [")
            for patch in entry["patches"]:
                lines.extend([
                    "      {",
                    f"        version: {patch['version']!r},",
                    f"        date: {patch['date']!r},",
                    "      },",
                ])
            lines.append("    ],")
        else:
            lines.append("    patches: [],")
        lines.append("  },")
    return "\n".join([*lines, "]"])


def sync(versions, releases):
    current_major = max(version[0] for version, _, _ in releases)
    entries = {entry["version"]: entry for entry in versions}
    for (major, minor, patch), tag, date in sorted(releases):
        base = f"{major}.{minor}.0"
        version = f"{major}.{minor}.{patch}"
        if patch == 0:
            if base not in entries:
                entries[base] = {
                    "version": base,
                    "github": f"https://github.com/{REPO}/releases/tag/{tag}",
                    "link": f"https://mantine.dev/changelog/{major}-{minor}-0",
                    "patches": [],
                }
            target = entries[base]
        elif base in entries:
            patches = entries[base]["patches"]
            target = next((p for p in patches if p["version"] == version), None)
            if target is None:
                target = {"version": version}
                patches.append(target)
        else:
            print(f"Skipped {version}: missing release {base}")
            continue
        if target.get("date") != date:
            print(f"{version}: {date}")
            target["date"] = date

    for entry in entries.values():
        major, minor, patch = version_key(entry)
        if major < MIN_MAJOR:
            continue
        patches = {p["version"]: p for p in reversed(entry["patches"])}
        ordered = sorted(patches.values(), key=version_key, reverse=True)
        if ordered != entry["patches"]:
            print(f"{entry['version']}: normalized patch list")
            entry["patches"] = ordered
        if major < current_major:
            link = f"https://v{major}.mantine.dev/changelog/{major}-{minor}-{patch}"
            if entry["link"] != link:
                print(f"{entry['version']}: {link}")
                entry["link"] = link
    return sorted(entries.values(), key=version_key, reverse=True)


def main():
    parser = argparse.ArgumentParser(description="Sync versions.ts with stable GitHub releases")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    content = VERSIONS_FILE.read_text()
    match = re.search(r"export const allVersions = (\[.*?^\]);", content, re.M | re.S)
    if not match:
        raise SystemExit("Cannot find allVersions in versions.ts")
    original = match[1]
    versions = ast.literal_eval(re.sub(r"^(\s+)(\w+):", r"\1'\2':", original, flags=re.M))
    if render(versions) != original or len({v["version"] for v in versions}) != len(versions):
        raise SystemExit("Unexpected versions.ts format or duplicate versions; no file written")

    releases = list(published_releases())
    if not releases:
        raise SystemExit("No published stable releases found")
    updated = render(sync(versions, releases))
    if updated == original:
        print("Already up to date.")
    elif args.dry_run:
        print("Dry run: no file written.")
    else:
        VERSIONS_FILE.write_text(content[:match.start(1)] + updated + content[match.end(1):])
        print(f"Updated {VERSIONS_FILE}")


if __name__ == "__main__":
    main()
