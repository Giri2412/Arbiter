# Offcut — Give scraps a second cut

**Arbiter Hacks V1 · Rethinking Waste**

## What it does

A teacher needs an 800 mm strip tomorrow. Today's class can leave 1,088 mm of material on the rack and still leave nothing long enough. Offcut plans both classes together so the teacher can set aside tomorrow's piece before the first class starts.

In the included simulation, the first class alone leaves lengths of 697, 244 and 147 mm. The second class would need a new 1,200 mm strip. Planning the same five pieces together uses only the three original offcuts. A side-by-side comparison shows how many fresh strips each approach needs. The printable plan marks tomorrow's piece in orange.

## How we built it

The app runs offline in a static HTML and JavaScript app. A JavaScript search tries increasing numbers of new strips, accounting for material lost with each cut. It backtracks when a placement blocks another piece and skips equivalent layouts. CSS draws the resulting plan to scale. Node.js tests check the example, capacity limits and material balance.

The workshop log stores plans in IndexedDB, offers optional private Supabase backups across devices and lets teachers record actual new strips opened and discarded weight after each batch. A CSV export separates estimates from completed batches for analysis.

## Waste problem and measurement

Small workshops can lose useful stock when one class cuts long strips into remnants too short for the next class. In a school pilot, we would alternate separate and joint planning across matched projects with comparable starting stock. We would weigh discarded scraps per completed project, count new strips opened and record whether reserved pieces were used. Checking final inventory and unfinished work would help distinguish genuine waste prevention from delayed disposal. The example demonstrates a planning result. Actual waste savings remain unmeasured.

## What's next

Pilot the workflow with two classes, measure how frequently labeled remnants are reused and add a shared rack inventory that teachers can correct after measuring actual leftovers.
