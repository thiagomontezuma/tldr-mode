#!/usr/bin/env sh
# Rebuilds tldr.skill (the upload file for claude.ai) from skills/tldr/SKILL.md.
#
#   sh scripts/build-skill.sh           rebuild tldr.skill
#   sh scripts/build-skill.sh --check   exit 1 if tldr.skill is out of date
#
# Run it after every edit to SKILL.md, so the two never drift apart.

root="$(cd -- "$(dirname -- "$0")/.." && pwd)"
skill="$root/skills/tldr/SKILL.md"
package="$root/tldr.skill"

if [ "$1" = "--check" ]; then
  if unzip -p "$package" tldr/SKILL.md 2>/dev/null | cmp -s - "$skill"; then
    echo "tldr.skill matches skills/tldr/SKILL.md"
    exit 0
  fi
  echo "tldr.skill is out of date: run sh scripts/build-skill.sh" >&2
  exit 1
fi

# Build beside the target and move it into place, so a failed zip never
# leaves a broken tldr.skill behind.
fresh="$package.new"
rm -f "$fresh"
(cd "$root/skills" && zip -q -X "$fresh" tldr/SKILL.md) || exit 1
mv -f "$fresh" "$package" || exit 1
echo "built tldr.skill"
