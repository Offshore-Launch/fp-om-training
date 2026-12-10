-- BCB Academy: ServiceTitan track (Dec 10, 2026).
-- Lets lesson_events accept ServiceTitan lesson ids (tf-1, tm1-1 ... tm7-5). Nothing else changes.
-- Before: '^h?(f|m[0-9]+)-[0-9]+$'   (FieldPulse f-1/m1-1, Housecall Pro hf-1/hm1-1)
-- After:  '^[ht]?(f|m[0-9]+)-[0-9]+$' (adds ServiceTitan tf-1/tm1-1). The SOP rule stays the same.
-- Run st_lessons_2026_12_10_precheck.sql first. Run this BEFORE the ServiceTitan pages go live. Needs Jaspher's OK.
begin;
alter table public.lesson_events drop constraint if exists lesson_events_lesson_id_check;
alter table public.lesson_events add constraint lesson_events_lesson_id_check
  check (lesson_id ~ '^[ht]?(f|m[0-9]+)-[0-9]+$' or lesson_id ~ '^sop-[a-z]{3}-[0-9]{2}$');
commit;
