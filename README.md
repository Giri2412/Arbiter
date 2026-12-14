# Offcut | Arbiter Hacks V1 • Rethinking Waste

Can two classes finish their projects with just three leftover strips? Offcut lets a teacher enter today's parts and reserve tomorrow's pieces before anyone starts cutting. It produces a printable layout and carries the remaining lengths into the next job.

## Try it
Open index.html in a modern browser or serve the repository root via GitHub Pages. No installation, accounts, APIs or network required. Run `node test.js` for regression and randomized material balance checks.

1. Load the example. Clear the next class field and calculate. The longest remaining strip is 697 mm.
2. Choose Use remaining stock, confirm the simulated handoff and request 800 mm for today. Calculate again. One new strip is needed.
3. Load the example again. Including both classes up front fits all five pieces into the original scraps. Expand the cut list to check every length. The dashboard uses a separate baseline of two brand-new strips with no scraps available.

## How it works
Plain JavaScript searches purchase counts starting at a lower bound from total length. For each count it places longer pieces first, tries tighter fits first, backtracks, skips symmetric choices and caches previously explored residual capacities. The first feasible count minimizes new strips under the model. It does not optimize remnant shapes or guarantee minimum discarded mass. A 150,000-visit cap stops difficult searches with an explicit message.

Use one material and cross-section at a time, intact stock, whole millimetres and one conservative loss per piece. Limit 12 input strips and 12 requested pieces. Print before closing the tab. Unsaved inputs are temporary. Orange pieces are part of the current cut list and are set aside for later use.

## Waste problem and measurement
A class can leave plenty of material in total but no single strip long enough for the next project. We would compare matched pairs of classes building the same projects with comparable starting inventory, alternating separate and joint planning. Record fresh strips opened, weigh discarded scraps per completed project and check whether reserved pieces actually get used. Track unfinished projects and leftover inventory so delayed disposal cannot masquerade as savings. The example is a simulation. No field results are claimed.

## Next steps
Pilot with a school workshop, add reusable bin labels and shared inventory, then compare predicted and observed leftovers to calibrate cut allowances.

[Read the hackathon submission and pilot plan](SUBMISSION.md)

## Workshop log

When both classes have requests, the comparison runs the first class alone and passes its remaining stock to the second. The example shows one new strip separately and zero together. The dashboard above compares against buying all stock new.

1. Calculate a plan, enter a batch name and save it. Restore inputs to recalculate a saved entry.
2. After the job, choose **Completed batch** and enter the actual number of fresh strips opened and discarded weight in grams. This creates a separate entry. Record each completed batch once.
3. Only completed entries contribute to totals. Export CSV includes both types. Delete an incorrect entry and record it again.

The log uses local browser storage for this site and device. It does not sync. Storage for local files may vary across browsers. Export regularly, especially before clearing site data.
