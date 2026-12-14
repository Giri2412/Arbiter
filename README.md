# Offcut | Arbiter Hacks V1 • Rethinking Waste

Can two classes finish their projects with just three leftover strips? Offcut lets a teacher enter today's parts and reserve tomorrow's pieces before anyone starts cutting. It produces a printable layout and carries the remaining lengths into the next job.

## Try it
[Open Offcut](https://giri2412.github.io/Arbiter/) or keep index.html, studio.js and qr.js together and open index.html in a modern browser or serve the repository root via GitHub Pages. No installation, accounts, APIs or network required. Run `node test.js` for regression and randomized material balance checks.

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

## Workshop log and cloud backup

1. Save a named plan. Search by name or filter by status. Choose **Complete plan** to enter measured waste and fresh strips without duplicating the plan. **Edit results** corrects a completed batch. Totals and CSV always include the full log.
2. Entries live in IndexedDB. The first launch imports the previous localStorage log on the same origin. Use the same browser and site address. Local files and published sites have separate storage.
3. For optional cloud backup, create an account or sign in with the existing Supabase project's credentials. Confirm email if prompted. The sign-in session lives in memory until reload or sign-out.
4. **Back up log** replaces the account's single backup with every entry on this device. **Merge backup** adds missing entries by creation timestamp. Local versions win conflicts, including older local versions. Deleting a local entry leaves the cloud copy intact until you replace or delete the backup.
5. On shared computers, use a separate browser profile. Signing out leaves the local log accessible. Export CSV before clearing site data.

Cloud storage uses Supabase Auth and PostgreSQL. The [schema](offcut.sql) is already installed on the configured project. For a fork, use your own Supabase project, apply the schema once and change base and publicKey in index.html. Only a publishable key belongs in the client. The backup limit is 2 MB of JSON per account.

## Sheet studio

Enter rectangular parts as width x height x quantity in millimetres, one group per line. Choose fixed grain to disable rotation. Twelve combinations of order and placement rules split free rectangles and discard contained regions. Offcut prefers the feasible result with the largest clear rectangle. This is a heuristic for a single sheet, not a proof of optimality or a machine cut sequence. Drag to reposition parts. Verify the actual remnant before saving it.

## Inventory

Print a QR label and scan it with a phone camera. The URL fragment carries the material name, ID and dimensions. Anyone with the label can read those details. Opening a piece replaces the active stock input. Remove used pieces manually. The rack stays on that device and is separate from strip-log backups. The QR generator is a local MIT-licensed copy of qrcode-generator 2.0.4.

## Reports and recommendations

Completed strip batches appear by local completion month. Older records use their original entry date. Supply the typical discarded grams for a comparable job to estimate reduction. Savings equal (all-new strip count minus actual new strips opened) times price in INR. These estimates exclude labor and offcut cost. Print to PDF or export monthly CSV.

Local k-nearest-neighbor regression compares the active strip plan with completed jobs across months using requested length and longest piece relative to strip length, scaled piece count and scaled cut loss. Within distance 1, average up to three nearest discarded weights per material. Two comparable records per material and two materials are required. Material suitability, density and strength must be checked independently.

## Team

Apply tasks.sql after offcut.sql on a fresh Supabase project. Share your account ID with a teammate. A sender assigns the active strip list or sheet coordinates, the recipient updates progress and the sender can withdraw the assignment. Refresh the board for updates. Plans are snapshots. Shared tasks do not grant access to private backups.

## Docker

Install Docker with Compose v2. From the repository root, run

```sh
docker compose up -d --build --wait
curl http://127.0.0.1:8080/healthz
```

Open [Offcut locally](http://127.0.0.1:8080/). The health endpoint returns `ok`. Set OFFCUT_PORT to change the host port. Run `docker compose logs` for diagnostics and `docker compose down` to stop. Repeat the build command after pulling changes.

The container serves the frontend on loopback. Browser data is separate for each origin. Supabase features still use the configured remote project. QR labels keep the public GitHub Pages address so phones can open them.

[Container CI](https://github.com/Giri2412/Arbiter/actions/workflows/container.yml) checks the planners, builds the image, waits for health and compares the served files. Successful pushes to main publish `ghcr.io/giri2412/arbiter:latest` and a full commit SHA tag. Private packages require registry login. GitHub Pages remains independent.
