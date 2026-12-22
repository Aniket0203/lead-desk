-- Keep old duplicate leads, but clear their repeated id so the index can be created.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX idx_leads_submission_id ON leads(submission_id);