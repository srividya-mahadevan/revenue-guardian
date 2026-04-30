-- Reset all seeded demo signals so the feed is never empty.
UPDATE public.signals SET resolved = false WHERE id LIKE 'sig_%';

-- Reset any staged/sent recovery actions on those signals back to queued.
UPDATE public.recovery_actions
SET status = 'queued', completed_at = NULL, recovered = false
WHERE signal_id LIKE 'sig_%';