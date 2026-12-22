# Incidents

## Setup: npm test did not run
- How I found it: `npm test` failed with "Cannot find module ...\test" on Node 24.
- Cause: the script  `node --test test/` did not accept the folder path.
- Fix: changed the script to "test": `node --test / test `change to `node --test` in Package.json file.



## bug No 1 - Late-night leads are missing from the summary 


 How I found it: I checked the start and end times used to build the summary in `digest.js`.

 Why it happened: The start time was missing the India timezone offset (`+05:30`). Because the server runs in UTC, it treated the start of the day as 5:30 AM IST instead of midnight, cutting off late-night leads.

 How I fixed it: I added `+05:30` to the start time so the day starts at the right time in IST(Indian Standard Time).

 How I tested it: I ran `test/digest.test.js` with the timezone forced to UTC. It failed before the fix and passed after.

## Why `+05:30` mattered

India Standard Time (IST) is 5 hours and 30 minutes ahead of UTC. Without `+05:30`, a timestamp like `00:00` can be read as `00:00 UTC`, which is `05:30 AM IST`—so leads between `12:00 AM` and `5:30 AM` IST got left out.


## Bug 2: "Leads today" suddenly drops to zero

 How I found it: I checked `app.js` and the Lambda notes in the `README`.
 Why it happened: The app was storing today's lead count in memory inside each separate copy of the Lambda function. When a request hit a different copy (or a fresh one started), it didn't know about leads counted elsewhere.
 How I fixed it: Changed it to count today's leads (starting from midnight IST) directly from the database so every copy sees the same number.
 How I tested it: `test/stats.test.js` adds a lead using one app instance and checks the count from another.

## Why "in memory" failed here

Serverless functions (like AWS Lambda) can spin up multiple copies at once or restart when idle. Memory resets on restart and isn't shared between copies—the database is the shared source of truth.


## bug NO 5- ## Bug 5: Notes show up empty

 How I found it: I checked the database migration files. Migration `003` was supposed to copy old notes from `body` to `content`.

 Why it happened: It had a mistake in the condition (`WHERE content IS NOT NULL`). Because the new `content` column was empty in every row, it skipped everything and copied nothing.

 How I fixed it: I created a new migration (`004`) with the right condition (`WHERE content IS NULL`) to copy the data. I left `003` untouched because it had already been applied to the live database.

 How I tested it: I ran `test/notes-migration.test.js`. It failed before adding `004` and passed after.

 