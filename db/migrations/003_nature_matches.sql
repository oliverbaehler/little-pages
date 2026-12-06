CREATE TABLE nature_matches (
  id text PRIMARY KEY,
  activity_type text NOT NULL CHECK (activity_type IN ('leaves', 'tracks')),
  word_id text NOT NULL REFERENCES concepts(id),
  clue_word_id text NOT NULL REFERENCES concepts(id),
  art_key text NOT NULL,
  hint_key text NOT NULL,
  UNIQUE (activity_type, word_id)
);
