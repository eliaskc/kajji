#!/bin/sh
# Creates a small jj repository to try the Blood build of kajji on, without touching a real one.
#
#   sh blood/scripts/fixture.sh DIR
#
# DIR must not exist yet. The repository gets a few revisions, two bookmarks, a side branch and
# a working copy with changes.
set -eu
dir=$1
if [ -e "$dir" ]; then
    echo "$dir already exists" >&2
    exit 1
fi
mkdir -p "$dir"
cd "$dir"
export JJ_CONFIG="$dir/.jjconfig.toml"
printf '[user]\nname = "Kajji Fixture"\nemail = "fixture@example.com"\n' > "$JJ_CONFIG"
jj git init . >/dev/null 2>&1
mkdir -p src/ui docs
printf 'fn main() {\n    println!("hello");\n}\n' > src/main.rs
printf '# Fixture\n\nA repo for kajji screenshots.\n' > README.md
jj commit -m "feat: initial commit" >/dev/null 2>&1
printf 'export function add(a: number, b: number): number {\n    return a + b\n}\n' > src/ui/math.ts
i=1
while [ "$i" -le 60 ]; do
    echo "line $i of the guide" >> docs/guide.md
    i=$((i + 1))
done
jj commit -m "feat: add math helpers and guide" >/dev/null 2>&1
jj bookmark create main -r @- >/dev/null 2>&1
sed -i.bak 's/hello/hello, world/' src/main.rs
sed -i.bak 's/line 30 of the guide/line thirty of the guide/; s/line 5 of the guide/line five of the guide/' docs/guide.md
rm -f src/main.rs.bak docs/guide.md.bak
printf 'export function sub(a: number, b: number): number {\n    return a - b\n}\n' >> src/ui/math.ts
rm README.md
echo "notes" > docs/notes.txt
jj commit -m "refactor: greet the world

Longer body explaining the change." >/dev/null 2>&1
jj bookmark create feature/greeting -r @- >/dev/null 2>&1
jj new main -m "fix: side branch" >/dev/null 2>&1
echo "side" > side.txt
jj new feature/greeting >/dev/null 2>&1
echo wip > wip.txt
jj log --no-pager
