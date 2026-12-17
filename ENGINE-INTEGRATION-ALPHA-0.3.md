# Alpha 0.3 engine integration handoff

Status: development/testing only. Do not change Creator preview-export wording or promote either branch until Jonah approves verified game compatibility.

Game integration branch: https://github.com/Indoor-Football-Tycoon/Indoor-football-tycoon/tree/v0.7-universe-alpha03-integration
Engine baseline: production b64f106af69e56b400a43252db47dadfee14efb6.
Creator contract verified directly against index.html at 500a2c320e3deabce03d3ce734c1d1414ed38f70.

- Schema 1 and 2: same active leagues/franchises contract. Schema 2 adds inactiveFranchises and rivalryPairs. IDs must be unique across active/inactive franchises; inactive status dormant or defunct, leagueId null/absent. Optional formerLeagueId and formerLeagueName are preserved, including references to former leagues not in the active list. Inactive identities do not get game state, rosters, accounts, memberships or fabricated records. Revival gameplay remains future scope.
- Creator rivalryPairs are unordered pairs of distinct existing franchise IDs. Declared ties are metadata; results, streaks and attendance appear only after games. Active rivals may have a provisional regional business preference before playing. Inactive rivals have no operating preference.
- city/state remain branding; marketCity/marketState and optional lat/lon/localCollege drive actual geography, travel, housing, recruiting and sponsor market. Existing signed sponsor contracts are preserved.
- manualAlignment true preserves named divisions/conferences and membership at opening. Minimum divisional meetings 0–4; equal per-team total games and home/away balance. Additional intra-division games are allowed; playoffs retain existing league-wide top four, not conference-specific qualification. After organic league movement, surviving members keep divisions, incoming franchises join the smallest/nearest division, and the minimum may decrease with a news announcement if necessary. Names and conferences remain until the league closes. Creator validation is respected; unsupported or invalid inputs are rejected instead of silently dropping metadata.
- Maximum 200 total active/inactive franchises in a pack. Existing gameplay closure archives remain separate from Creator-supplied dormant/defunct identities.
- No changes to Creator draft/recovery storage, save schema, export functionality, production hosting or private gate.

Focused engine results: generated original Creator sample plus synthetic dormant/defunct and manual alignment fixture; 345 feasible alignment cases passed, 249 infeasible rejected, 15 other invalid input/save cases rejected, 5 custom seasons / 246 games / 5 backup roundtrips, schema 1 six-week seeded parity and legacy restoration. Full regression and browser CI checks are separate release gates. No real tester data used.

Future coordination: once both branches are approved, release the game engine first, then update Creator export wording to confirm compatibility. The preview filename is not used as a schema signal; metadata determines compatibility.

## Release preparation (2026-12-17)
Jonah confirmed the game production deployment succeeded after the integration merge f7c64ec. Creator release wording updated at 2ebde6d1798d0074d5ff985b8a02fb27ee93a93c; no draft storage or export schema changes. Original Creator main 5681ac324859cde19ac895034a338ba588b966f5 preserved in rollback-creator-before-alpha03. Direct synthetic checks against the exact Creator source and released game engine passed: non-destructive legacy migration, original raw draft preservation, recovery copy, schema 1 and 2 exports, dormant identity and former league, separate home market, declared rivalry with no invented meetings, same-ID reactivation in Creator, cross-tab write rejection and malformed draft preservation. Browser gate added at 707d4b8034bc0683e05ccb6510f1448f32e3e900, run 50144341943. Creator PR #2 remains unmerged pending its Chromium/WebKit result. Matt's real draft and physical devices remain untested; use independent JSON backups before upgrading. Creator offline caching is not implemented. No production hosting change yet.
