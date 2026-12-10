-- Rollback for st_lessons_2026_12_10.sql. Only if the ServiceTitan track is taken down.
-- The old rule can't come back while ServiceTitan rows exist, so those rows are removed first (this deletes ServiceTitan progress).
delete from public.lesson_events where lesson_id ~ '^t(f|m[0-9]+)-[0-9]+$';
alter table public.lesson_events drop constraint if exists lesson_events_lesson_id_check;
alter table public.lesson_events add constraint lesson_events_lesson_id_check
  check (lesson_id ~ '^h?(f|m[0-9]+)-[0-9]+$' or lesson_id ~ '^sop-[a-z]{3}-[0-9]{2}$');
