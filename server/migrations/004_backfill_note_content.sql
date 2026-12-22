-- 003 skipped every row because new `content` values start as NULL.
UPDATE notes SET content = body WHERE content IS NULL;