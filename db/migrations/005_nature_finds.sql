-- Preserve existing leaf/track identities while allowing several clues per plant.
ALTER TABLE nature_photos DROP CONSTRAINT nature_photos_kind_check;
ALTER TABLE nature_photos ADD CONSTRAINT nature_photos_kind_check
  CHECK (kind IN ('leaf','tree','plant','nut','fruit','seed','cone','flower','bark'));
ALTER TABLE nature_matches DROP CONSTRAINT nature_matches_activity_type_word_id_key;
ALTER TABLE nature_matches ADD COLUMN clue_kind text;
ALTER TABLE nature_matches ADD COLUMN plant_group text;
UPDATE nature_matches SET clue_kind=CASE WHEN activity_type='leaves' THEN 'leaf' ELSE 'track' END,
  plant_group=CASE WHEN activity_type='leaves' THEN 'trees' ELSE 'animals' END;
ALTER TABLE nature_matches ALTER COLUMN clue_kind SET NOT NULL;
ALTER TABLE nature_matches ALTER COLUMN plant_group SET NOT NULL;
ALTER TABLE nature_matches ADD CONSTRAINT nature_matches_clue_kind_check
  CHECK (clue_kind IN ('leaf','nut','fruit','seed','cone','flower','bark','track'));
ALTER TABLE nature_matches ADD CONSTRAINT nature_matches_plant_group_check
  CHECK ((activity_type='tracks' AND plant_group='animals' AND clue_kind='track')
    OR (activity_type='leaves' AND plant_group IN ('trees','bushes') AND clue_kind<>'track'));
ALTER TABLE nature_matches ADD CONSTRAINT nature_matches_plant_clue_unique UNIQUE(activity_type,word_id,clue_kind);
-- A composite reference ensures a clue can only use a photo of that plant/kind.
ALTER TABLE nature_photos ADD CONSTRAINT nature_photos_identity_kind UNIQUE(id,word_id,kind);
ALTER TABLE nature_matches ADD COLUMN clue_photo_id text;
UPDATE nature_matches AS m SET clue_photo_id=p.id FROM nature_photos AS p
  WHERE m.word_id=p.word_id AND m.clue_kind=p.kind;
ALTER TABLE nature_matches ADD CONSTRAINT nature_matches_clue_photo_fk
  FOREIGN KEY(clue_photo_id,word_id,clue_kind) REFERENCES nature_photos(id,word_id,kind);
