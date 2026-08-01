# My Learning

A static first-grade learning application designed around a predictable, area-first flow:

1. Choose from Math, Reading, Science, My World, and Art & Music.
2. See what happened last time and the one skill that comes next.
3. Complete the same four lesson steps: Warm-up, Learn Together, Your Turn, and Finish.
4. Continue in the same area or move to the next area.

The child home screen keeps all five areas easy to find while giving one prominent
resume action. Aariv can also choose a motivating buddy theme: basketball, pets,
friendly faces, or number towers.

Voice directions and playful answer sounds have separate controls, so reading support
can stay on even when a quieter session is needed. Broader curriculum and reporting
views remain available for grown-ups.

## Local checks

```powershell
node scripts/validate-curriculum.js
node scripts/audit-content.js
Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

See [CURRICULUM_SOURCES.md](CURRICULUM_SOURCES.md) for standards, open-resource
references, writing rules, and the current reviewed-content scope.

Start the included static server:

```powershell
node scripts/serve-local.js
```
