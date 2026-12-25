import re
import subprocess
from pathlib import Path


def check(condition, message):
    if not condition:
        print(f"ERROR: {message}")
        errors.append(message)


def check_links(page, text):
    for link in re.findall(r"\]\(([^)\s]+)\)", text):
        if "://" in link:
            continue
        path, _, anchor = link.partition("#")
        target = page.parent / path if path else page
        check(target.exists(), f"{page}: missing {link}")
        if anchor and target.is_file():
            headings = re.findall(r"^#+ (.+)$", target.read_text(), re.M)
            slugs = {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings}
            check(anchor in slugs, f"{page}: missing heading {link}")


errors = []
index = Path("AGENTS.md").read_text()
files = subprocess.check_output(
    ["git", "ls-files", "-co", "--exclude-standard", "-z", "--", ".agents/skills", ".claude/skills"],
    text=True,
)
visible = {Path(p) for p in files.split("\0") if p}
names = {p.parts[2] for p in visible}
names.update(re.findall(r"\]\(\.agents/skills/([^/]+)/SKILL\.md\)", index))

print(f"{'Skill':24} {'Entry':>6} {'All MD':>7}")
entries = total = 0
for name in sorted(names):
    folder = Path(".agents/skills") / name
    entry = folder / "SKILL.md"
    alias = Path(".claude/skills") / name
    check(f"[{name}]({entry.as_posix()})" in index, f"{name}: missing AGENTS.md entry")
    check(entry in visible and entry.is_file(), f"{entry} missing or ignored")
    check(alias in visible and alias.is_symlink() and alias.readlink() == Path("../..") / folder,
          f"{alias} must be a tracked or trackable relative link to {folder}")
    if not entry.is_file():
        continue

    text = entry.read_text()
    header = rf"^---\nname: {re.escape(name)}\ndescription: \S[^\n]*\n---\n"
    check(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) and re.match(header, text),
          f"{entry}: expected kebab-case folder, matching name and one-line description")
    words = len(text.split())
    count = 0
    for helper in (folder / "scripts").glob("*"):
        if helper.is_file() and not helper.name.startswith("."):
            check(helper in visible, f"{helper} is ignored")
    for page in folder.rglob("*.md"):
        check(page in visible, f"{page} is ignored")
        contents = page.read_text()
        check_links(page, contents)
        count += len(contents.split())
    print(f"{name:24} {words:6} {count:7}")
    entries += words
    total += count

print(f"{'Total':24} {entries:6} {total:7}")
raise SystemExit(1 if errors else 0)
