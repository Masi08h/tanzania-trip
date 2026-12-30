-- Optional: the made-up route, to try the app with. "Remove the sample" in the app deletes it.
insert into public.items (collection, id, data) values
  ('stops', 's1', '{"id":"s1","name":"Arusha","arrive":"2027-05-28","leave":"2027-05-30","note":"Arrive and rest."}'),
  ('stops', 's2', '{"id":"s2","name":"Serengeti","arrive":"2027-05-30","leave":"2027-06-03","note":"Game drives."}'),
  ('stops', 's3', '{"id":"s3","name":"Zanzibar","arrive":"2027-06-03","leave":"2027-06-09","note":"Beach and Stone Town."}')
on conflict do nothing;
