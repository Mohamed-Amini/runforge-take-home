#!/usr/bin/env bash
set -euo pipefail

if (( $# != 2 )); then
  printf 'Usage: %s <base> <head>\n' "$0" >&2
  exit 2
fi

base=$1
head=$2

changed_lines() {
  git diff --numstat "$@" | awk '$1 != "-" && $2 != "-" { total += $1 + $2 } END { print total + 0 }'
}

pr_size=$(changed_lines "$base...$head")
printf 'Pull request: %s changed lines (limit 700)\n' "$pr_size"
if (( pr_size > 700 )); then
  printf 'Split the pull request into smaller changes.\n' >&2
  exit 1
fi

while IFS= read -r commit; do
  commit_size=$(changed_lines "$commit^" "$commit")
  printf 'Commit %.7s: %s changed lines (limit 400)\n' "$commit" "$commit_size"
  if (( commit_size > 400 )); then
    printf 'Split the commit into smaller changes.\n' >&2
    exit 1
  fi
done < <(git rev-list --no-merges "$base..$head")
