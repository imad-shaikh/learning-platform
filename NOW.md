# Now

- **Current** — Storage resilience checkpoint `7123d1b` passed typecheck, unit tests, static export and 113 browser checks, but the blocked-storage regression timed out. Source review found unguarded navigator preference/progress access. This follow-up guards those accesses and adds collapse/expand coverage to the existing regression. Verify exact remote CI before dependent work.
- **Next** — Harden Markdown heading extraction. Compatibility scan of all 25 current lessons found the proposed fenced-code-aware parser preserves all 106 existing heading IDs; implementation is deferred until storage verification passes. Then integrate inline checks and contextual references with stable scopes.
- **Maintainability gate** — Split page-specific CSS and workspace presentation at natural boundaries during redesign; inspect rendered desktop/mobile layouts in both themes before updating baselines. Keep off main pending cohesive review.
