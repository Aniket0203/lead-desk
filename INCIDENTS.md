# Incidents

## Setup: npm test did not run
- How I found it: `npm test` failed with "Cannot find module ...\test" on Node 24.
- Cause: the script  `node --test test/` did not accept the folder path.
- Fix: changed the script to "test": `node --test / test `change to `node --test` in Package.json file.



## Bug 1 - Late-night leads are missing from the summary 

The README says the server clock is IST, but AWS Lambda uses UTC by default.
git 
 How I found it: I checked the start and end times used to build the summary in `digest.js`.

 Why it happened: The start time was missing the India timezone offset (`+05:30`). Because the server runs in UTC, it treated the start of the day as 5:30 AM IST instead of midnight, cutting off late-night leads.

 How I fixed it: I added `+05:30` to the start time so the day starts at the right time in IST(Indian Standard Time).

 How I tested it: I ran `test/digest.test.js` with the timezone forced to UTC. It failed before the fix and passed after.

## Why +05:30 mattered

India Standard Time (IST) is 5 hours and 30 minutes ahead of UTC. Without `+05:30`, a timestamp like `00:00` can be read as `00:00 UTC`, which is `05:30 AM IST`—so leads between `12:00 AM` and `5:30 AM` IST got left out.


## Bug 2: "Leads today" suddenly drops to zero

 How I found it: I checked `app.js` and the Lambda notes in the `README`.

 Why it happened: The app was storing today's lead count in memory inside each separate copy of the Lambda function. When a request hit a different copy (or a fresh one started), it didn't know about leads counted elsewhere.

 How I fixed it: Changed it to count today's leads (starting from midnight IST) directly from the database so every copy sees the same number.

 How I tested it: `test/stats.test.js` adds a lead using one app instance and checks the count from another.

## Why "in memory" failed here
Serverless functions (like AWS Lambda) can spin up multiple copies at once or restart when idle. Memory resets on restart and isn't shared between copies—the database is the shared source of truth.



 ## Bug 3: The leads list loads slowly

 How I found it: I checked the list route. The `README` notes that each database query takes about 10 ms, so too many queries add up fast.

 Why it happened: For every single lead in the list, the app ran two extra queries—a classic N+1 query problem.

 How I fixed it: I fetched the owner's name and notes count together in one query instead, and added a database index on `notes.lead_id` to make lookups faster.

 How I tested it: `test/list-speed.test.js` counts how many queries run when loading the list.

### Why the index helps

An index on `notes.lead_id` lets the database jump straight to the notes for a given lead instead of scanning the whole `notes` table row by row.



## Bug 4: Managers can see leads from other teams 

 How I found it: I checked `access.js` and every route that displays lead information.

 Why it happened: Managers were accidentally given the same full access as admins. On top of that, the lead detail and notes routes were missing access checks completely.

 How I fixed it: I restricted managers so they can only view their own team's leads, and added that access check to both the detail and notes routes.

 How I tested it: `test/access.test.js` checks that the list, detail, and notes routes all enforce the right access rules.


 ## Bug 5: Notes show up empty

 How I found it: I checked the database migration files. Migration `003` was supposed to copy old notes from `body` to `content`.

 Why it happened: It had a mistake in the condition (`WHERE content IS NOT NULL`). Because the new `content` column was empty in every row, it skipped everything and copied nothing.

 How I fixed it: I created a new migration (`004`) with the right condition (`WHERE content IS NULL`) to copy the data. I left `003` untouched because it had already been applied to the live database.

 How I tested it: I ran `test/notes-migration.test.js`. It failed before adding `004` and passed after.



 ## Bug 6: Duplicate leads and extra thank-you emails

 How I found it: I checked the `POST /api/leads` route and `EnquiryForm.jsx`.

 Why it happened: Tapping submit again sends the same `submission_id`, but the server never checked if it had already seen it.

 How I fixed it: I added a unique index on `submission_id` so the database rejects duplicates, and only sent the thank-you email when a brand-new lead is saved.

 How I tested it: `test/duplicate.test.js` submits the same enquiry twice at the same time.
 
 Known limitation: If sending the email fails after the lead is saved, retrying the request won't resend the email.

### Why a unique index helps

A unique index enforces the rule at the database level—even if two requests arrive at the exact same millisecond, only one row can be inserted.
 