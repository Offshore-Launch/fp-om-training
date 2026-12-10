-- Read-only check before st_lessons_2026_12_10.sql (changes nothing).
-- Go ahead only if:
-- 1. The first query shows one rule named lesson_events_lesson_id_check with the '^h?(f|m[0-9]+)-[0-9]+$' pattern and the sop- pattern.
-- 2. The second query shows only the first letters f, h, m and s.
select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.lesson_events'::regclass and contype = 'c';
select left(lesson_id, 1) as first_letter, count(*) from public.lesson_events group by 1 order by 1;
