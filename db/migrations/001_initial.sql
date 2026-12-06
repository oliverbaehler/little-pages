CREATE TABLE vocabulary_imports (
  id text PRIMARY KEY,
  sha256 text NOT NULL CHECK (length(sha256) = 64),
  source jsonb NOT NULL,
  concept_count integer NOT NULL CHECK (concept_count > 0),
  inserted_count integer NOT NULL,
  updated_count integer NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE concepts (
  id text PRIMARY KEY,
  part_of_speech text NOT NULL CHECK (part_of_speech IN ('noun','verb','adjective','adverb','pronoun','determiner','preposition','conjunction','interjection','numeral','expression')),
  topic text NOT NULL CHECK (topic IN ('animals','food','nature','home','people','places','actions','describing','position','grammar','numbers','everyday')),
  emoji text NOT NULL CHECK (char_length(emoji) BETWEEN 1 AND 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE concept_translations (
  concept_id text NOT NULL REFERENCES concepts(id),
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 120),
  PRIMARY KEY (concept_id, language)
);
CREATE INDEX concept_topic_idx ON concepts(topic, part_of_speech);
CREATE INDEX translation_language_idx ON concept_translations(language, label);
CREATE TABLE import_concepts (
  import_id text NOT NULL REFERENCES vocabulary_imports(id),
  concept_id text NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (import_id, concept_id)
);
CREATE TABLE verb_forms (
  concept_id text NOT NULL REFERENCES concepts(id),
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  person smallint NOT NULL CHECK (person BETWEEN 0 AND 5),
  pronoun text NOT NULL,
  form text NOT NULL,
  phrase text NOT NULL,
  PRIMARY KEY (concept_id, language, person)
);
CREATE TABLE picture_sentences (
  id text PRIMARY KEY,
  concepts jsonb NOT NULL CHECK (jsonb_typeof(concepts) = 'array')
);
CREATE TABLE sentence_translations (
  sentence_id text NOT NULL REFERENCES picture_sentences(id),
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  sentence text NOT NULL,
  PRIMARY KEY (sentence_id, language)
);
CREATE TABLE ui_messages (
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  key text NOT NULL,
  message text NOT NULL,
  PRIMARY KEY (language, key)
);
CREATE TABLE daily_word_schedule (
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  slot smallint NOT NULL CHECK (slot BETWEEN 0 AND 31),
  concept_id text NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (language, slot)
);
CREATE TABLE workspaces (
  id uuid PRIMARY KEY,
  token_sha256 text NOT NULL CHECK (length(token_sha256) = 64),
  revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
  state jsonb NOT NULL CHECK (jsonb_typeof(state) = 'object'),
  activities jsonb NOT NULL CHECK (jsonb_typeof(activities) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
-- JSONB preserves the existing book schema; these views make it queryable in SQL.
CREATE VIEW saved_books AS
  SELECT w.id AS workspace_id, b.value->>'id' AS book_id,
    b.value->>'title' AS title, b.value->>'language' AS language, b.value AS document
  FROM workspaces w CROSS JOIN LATERAL jsonb_array_elements(w.state->'books') b;
CREATE VIEW saved_pages AS
  SELECT b.workspace_id, b.book_id, p.value->>'id' AS page_id,
    p.value->>'language' AS language, p.value AS document
  FROM saved_books b CROSS JOIN LATERAL jsonb_array_elements(b.document->'pages') p;
CREATE VIEW saved_daily_games AS
  SELECT w.id AS workspace_id, g.key AS game_key, g.value->>'conceptId' AS concept_id,
    g.value->'guesses' AS guesses, g.value->>'hintUsed' AS hint_used
  FROM workspaces w CROSS JOIN LATERAL jsonb_each(w.activities->'games') g;
