begin;
-- Keep the original subject IDs intact. Psychology is the sixth subject.
alter table public.library_items
 drop constraint library_items_subject_check,
 add constraint library_items_subject_check check (subject in ('0','1','2','3','4','5'));
commit;
