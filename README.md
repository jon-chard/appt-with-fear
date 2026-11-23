# Appointment with F.E.A.R. — comic game

A private, personal digital adaptation of *Appointment with F.E.A.R.* built as
an animated comic-book game.

## Play

Open `app/index.html` in a browser.

The playable game is entirely static: HTML, CSS, JavaScript and local image
assets. It does not require a server or build step.

## Repository layout

```text
app/                       Playable static web application
  assets/css/              Stylesheets
  assets/images/           Comic artwork
  assets/js/               Game engine and story data
docs/                      Implementation plans and audit notes
reports/route-audit/       Generated parity reports and route atlas
scripts/                   Route-audit and report builders
spec/                      Book-derived passages, edges and contracts
tests/                     Mechanics, route and reachability tests
run-tests.sh               Complete four-power release gate
```

The source book PDF is deliberately not included. Tests that validate the
implemented decision graph use the extracted route specification committed in
`spec/`. Generated audit material is written to `reports/route-audit/`.

## Test

Node.js and Python 3 are required. From the repository root, run:

```sh
./run-tests.sh
```

The exhaustive tests cover all four powers and fail on cross-power routes,
uncontracted screens, runtime errors, truncated searches or unresolved parity
rows.

