# Incidents

## Setup: npm test did not run
- How I found it: `npm test` failed with "Cannot find module ...\test" on Node 24.
- Cause: the script  `node --test test/` did not accept the folder path.
- Fix: changed the script to "test": `node --test / test `change to `node --test` in Package.json file.


## bug NO 5- ## Bug 5: Notes show up empty

 How I found it: I checked the database migration files. Migration `003` was supposed to copy old notes from `body` to `content`.

 Why it happened: It had a mistake in the condition (`WHERE content IS NOT NULL`). Because the new `content` column was empty in every row, it skipped everything and copied nothing.

 How I fixed it: I created a new migration (`004`) with the right condition (`WHERE content IS NULL`) to copy the data. I left `003` untouched because it had already been applied to the live database.

 How I tested it: I ran `test/notes-migration.test.js`. It failed before adding `004` and passed after.

 