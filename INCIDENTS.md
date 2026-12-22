# Incidents

## Setup: npm test did not run
- How I found it: `npm test` failed with "Cannot find module ...\test" on Node 24.
- Cause: the script  `node --test test/` did not accept the folder path.
- Fix: changed the script to "test": `node --test / test `change to `node --test` in Package.json file.