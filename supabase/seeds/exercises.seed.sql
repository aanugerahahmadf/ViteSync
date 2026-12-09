-- Idempotent exercise catalog seed (id/en). No user data.
insert into public.exercises (slug, name_en, name_id, muscle_group, equipment)
values
  ('barbell-back-squat', 'Barbell back squat', 'Squat barbel', 'legs', 'barbell'),
  ('goblet-squat', 'Goblet squat', 'Squat goblet', 'legs', 'dumbbell'),
  ('leg-press', 'Leg press', 'Leg press', 'legs', 'machine'),
  ('romanian-deadlift', 'Romanian deadlift', 'Deadlift Rumania', 'legs', 'barbell'),
  ('walking-lunge', 'Walking lunge', 'Lunge berjalan', 'legs', 'bodyweight'),
  ('hip-thrust', 'Hip thrust', 'Hip thrust', 'glutes', 'barbell'),
  ('glute-bridge', 'Glute bridge', 'Jembatan glute', 'glutes', 'bodyweight'),
  ('bench-press', 'Bench press', 'Bench press', 'chest', 'barbell'),
  ('dumbbell-press', 'Dumbbell press', 'Press dumbbell', 'chest', 'dumbbell'),
  ('push-up', 'Push-up', 'Push-up', 'chest', 'bodyweight'),
  ('cable-fly', 'Cable fly', 'Cable fly', 'chest', 'cable'),
  ('pull-up', 'Pull-up', 'Pull-up', 'back', 'bodyweight'),
  ('lat-pulldown', 'Lat pulldown', 'Lat pulldown', 'back', 'cable'),
  ('barbell-row', 'Barbell row', 'Row barbel', 'back', 'barbell'),
  ('seated-row', 'Seated row', 'Row duduk', 'back', 'machine'),
  ('overhead-press', 'Overhead press', 'Press overhead', 'shoulders', 'barbell'),
  ('lateral-raise', 'Lateral raise', 'Lateral raise', 'shoulders', 'dumbbell'),
  ('dumbbell-curl', 'Dumbbell curl', 'Curl dumbbell', 'biceps', 'dumbbell'),
  ('triceps-pushdown', 'Triceps pushdown', 'Pushdown triceps', 'triceps', 'cable'),
  ('plank', 'Plank', 'Plank', 'core', 'bodyweight'),
  ('dead-bug', 'Dead bug', 'Dead bug', 'core', 'bodyweight'),
  ('russian-twist', 'Russian twist', 'Russian twist', 'core', 'bodyweight'),
  ('burpee', 'Burpee', 'Burpee', 'cardio', 'bodyweight'),
  ('jump-rope', 'Jump rope', 'Lompat tali', 'cardio', 'other'),
  ('kettlebell-swing', 'Kettlebell swing', 'Ayun kettlebell', 'full_body', 'kettlebell'),
  ('farmers-carry', 'Farmer''s carry', 'Farmer carry', 'full_body', 'dumbbell')
on conflict (slug) do update set
  name_en = excluded.name_en,
  name_id = excluded.name_id,
  muscle_group = excluded.muscle_group,
  equipment = excluded.equipment;

update public.exercises set
  description_en = case slug
    when 'push-up' then 'A horizontal push using your bodyweight. Keep ribs down and move as one unit.'
    when 'goblet-squat' then 'A squat variation that is easy to learn at home with one dumbbell or kettlebell.'
    when 'glute-bridge' then 'Drive through the feet and squeeze the glutes at the top without arching the back.'
    when 'plank' then 'Brace the trunk and keep a straight line from shoulders to heels.'
    else description_en
  end,
  description_id = case slug
    when 'push-up' then 'Dorong tubuh dengan kontrol. Jaga badan tetap satu garis.'
    when 'goblet-squat' then 'Variasi squat yang mudah dilakukan di rumah dengan satu beban.'
    when 'glute-bridge' then 'Dorong telapak kaki dan kencangkan glute di posisi atas.'
    when 'plank' then 'Kencangkan core dan jaga tubuh tetap lurus.'
    else description_id
  end,
  primary_muscles = case
    when muscle_group = 'legs' then array['quadriceps', 'hamstrings']
    when muscle_group = 'glutes' then array['glutes', 'hamstrings']
    when muscle_group = 'chest' then array['chest', 'triceps']
    when muscle_group = 'back' then array['back', 'biceps']
    when muscle_group = 'core' then array['core']
    else array[muscle_group]
  end,
  location = case when equipment = 'bodyweight' then 'any' else 'gym' end,
  instructions = case slug
    when 'push-up' then '["Place hands just outside shoulders","Brace your core","Lower chest with control","Push the floor away"]'::jsonb
    when 'goblet-squat' then '["Hold weight at chest","Sit between your hips","Keep knees tracking toes","Stand tall"]'::jsonb
    when 'plank' then '["Set elbows under shoulders","Squeeze glutes","Breathe slowly","Stop if lower back sags"]'::jsonb
    else instructions
  end;
