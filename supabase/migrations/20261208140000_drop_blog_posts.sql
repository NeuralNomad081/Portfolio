-- Blog posts moved out of the database into Markdown files in the repo (content/blog).
-- Posts are now read-only in production: the only way to publish or change one is to
-- commit a file to main and deploy. Dropping the table removes every write path
-- (RLS policies, the owner editor, the updated_at trigger) at the source.
--
-- At the time of this migration the table held only an unpublished starter draft.

drop table if exists public.posts;
drop function if exists private.touch_post();
