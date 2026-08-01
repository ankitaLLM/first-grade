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

## Live site and sign-in

The application is deployed through GitHub Pages at
[ankitallm.github.io/first-grade](https://ankitallm.github.io/first-grade/).
Every push to `main` runs `.github/workflows/deploy.yml`.

The browser uses the Supabase project configured in `js/config.js`. Google sign-in
returns to `https://ankitallm.github.io/first-grade/`, and signed-in progress is
stored in the `public.progress` row belonging to that user's Supabase ID. Local
progress remains available when the family chooses not to sign in.

Supabase Authentication must keep this exact production URL in **URL
Configuration > Redirect URLs**. The Google provider's authorized redirect URI is
the Supabase callback URL shown by Supabase under **Authentication > Providers >
Google**. The reproducible table and row-level-security definition is in
`supabase/progress.sql`.
