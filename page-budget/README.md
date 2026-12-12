# page-budget

Checks built static sites: every HTML page must be at most `LIMIT_KB` (default 14 KB, one TCP round trip)
gzipped and carry no executable `<script>` (speculation rules and JSON-LD are allowed).

    node page-budget/budget.mjs ~/projects/ShinigamiSpectrum/justgetitdone/sites/*/dist
