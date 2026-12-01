// Runs once in the main Jest process, before any test worker starts, so the
// workers inherit this zone. Setting `process.env.TZ` inside a test file has
// no effect: each file gets its own copy of `process.env`.
//
// Berlin is ahead of UTC (so a UTC-based date would fail the just-after-
// midnight cases) and has daylight saving (clocks move on 2026-10-25 and
// 2027-03-28), so it covers both kinds of date bug.
export default function globalSetup(): void {
  process.env.TZ = 'Europe/Berlin';
}
