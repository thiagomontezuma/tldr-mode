#!/usr/bin/env sh
# tldr always-on, opt-in. The skill itself (skills/tldr/SKILL.md) is not changed.
#
#   tldr-scope.sh start                              SessionStart hook: prints context for Claude
#   tldr-scope.sh set machine|project [lite|tight|ultra]   keep tldr on for every session there
#   tldr-scope.sh set session                        no always-on, and do not ask again
#   tldr-scope.sh off                                same as "set session"
#   tldr-scope.sh status                             prints "<level> <scope>" or "off"
#
# ponytail: sh only (macOS, Linux, Git Bash on Windows). Add a Node or PowerShell
# twin if native Windows shells need to be supported.

flag_name=.tldr-always
machine_flag="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/$flag_name"
project_flag="${CLAUDE_PROJECT_DIR:-$PWD}/.claude/$flag_name"
self="$(cd -- "$(dirname -- "$0")" && pwd)/$(basename -- "$0")"
skill="$(dirname -- "$self")/../skills/tldr/SKILL.md"

# A flag holds one word. A project flag can come from a cloned repo, so its
# content is only ever compared against known words and never printed.
read_flag() {
  [ -f "$1" ] && head -c 16 "$1" | tr -d '[:space:]'
}

is_level() {
  case "$1" in
    lite|tight|ultra) return 0 ;;
    *) return 1 ;;
  esac
}

# Sets $level and $scope from the flags. Returns 1 when always-on is not set.
resolve() {
  project_value=$(read_flag "$project_flag")
  machine_value=$(read_flag "$machine_flag")
  if is_level "$project_value"; then
    level=$project_value
    scope=project
  elif is_level "$machine_value"; then
    level=$machine_value
    scope=machine
  else
    return 1
  fi
}

# One line for the status line module: "<level> <scope>" or "off".
status() {
  if resolve; then
    echo "$level $scope"
  else
    echo off
  fi
}

start() {
  if ! resolve; then
    if [ "$machine_value" = session ]; then
      printf 'tldr plugin: always-on is off by the user'"'"'s choice. Do not ask about it. Only if the user asks to keep tldr on for every session, run: sh "%s" set machine|project <lite|tight|ultra>\n' "$self"
    else
      printf 'tldr plugin: say nothing about this unless the user turns the tldr skill on in this session. If they do, ask two things together, even when a level is already remembered (then offer the remembered level first): which level (lite, tight or ultra), and ask once where tldr should stay on: (1) every session on this machine, (2) every session in this project, (3) this session only. Use an interactive choice tool if one is available. Then run: sh "%s" set <machine|project|session> <lite|tight|ultra>\n' "$self"
    fi
    return 0
  fi

  [ -f "$skill" ] || return 0
  printf 'TLDR MODE IS ON at level %s for this whole session (always-on, scope: %s). Do not ask which level or scope. "stop tldr" turns it off for this session. If the user asks, in any words, to change the saved level or where tldr stays on, run: sh "%s" set <machine|project> <lite|tight|ultra>. If they ask to turn always-on off, run: sh "%s" off\n\n' \
    "$level" "$scope" "$self" "$self"
  cat "$skill"
}

save() {
  scope=$1
  level=${2:-tight}
  case "$scope" in
    machine)
      # The project flag wins over the machine flag, so drop it here or the
      # new machine setting would not apply in the project it was chosen from.
      rm -f "$project_flag"
      target=$machine_flag
      ;;
    project) target=$project_flag ;;
    session)
      rm -f "$project_flag"
      target=$machine_flag
      level=session
      ;;
    *)
      echo "usage: tldr-scope.sh set machine|project|session [lite|tight|ultra]" >&2
      return 2
      ;;
  esac
  if [ "$level" != session ] && ! is_level "$level"; then
    echo "level must be lite, tight or ultra" >&2
    return 2
  fi
  # A cloned repo can ship the flag, or its .claude folder, as a symlink.
  # Writing through it would overwrite a file outside the project, so refuse.
  target_dir=$(dirname -- "$target")
  if [ -L "$target" ] || [ -L "$target_dir" ]; then
    echo "tldr: refusing to write, $target or its folder is a symlink" >&2
    return 1
  fi
  mkdir -p "$target_dir" || return 1
  rm -f "$target" || return 1
  printf '%s\n' "$level" > "$target" || return 1
  echo "tldr: saved \"$level\" to $target"
}

case "$1" in
  # A hook must never block session start, so "start" always exits 0.
  start) start; exit 0 ;;
  status) status ;;
  set) save "$2" "$3" ;;
  off) save session ;;
  *)
    echo "usage: tldr-scope.sh start | set <scope> [level] | off" >&2
    exit 2
    ;;
esac
