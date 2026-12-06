CREATE TABLE phrase_link_imports (
  id text PRIMARY KEY,
  sha256 text NOT NULL CHECK (length(sha256) = 64),
  source jsonb NOT NULL,
  phrase_count integer NOT NULL CHECK (phrase_count > 0),
  token_count integer NOT NULL CHECK (token_count > 0),
  linked_token_count integer NOT NULL CHECK (linked_token_count >= 0),
  imported_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE phrase_annotations (
  phrase_id text NOT NULL,
  language text NOT NULL,
  text text NOT NULL,
  import_id text NOT NULL REFERENCES phrase_link_imports(id),
  PRIMARY KEY (phrase_id, language),
  FOREIGN KEY (phrase_id, language) REFERENCES concept_translations(concept_id, language)
);
CREATE TABLE phrase_tokens (
  phrase_id text NOT NULL,
  language text NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  surface text NOT NULL CHECK (char_length(surface) > 0),
  PRIMARY KEY (phrase_id, language, position),
  FOREIGN KEY (phrase_id, language) REFERENCES phrase_annotations(phrase_id, language) ON DELETE CASCADE
);
CREATE TABLE phrase_token_words (
  phrase_id text NOT NULL,
  language text NOT NULL,
  position integer NOT NULL,
  reference_index integer NOT NULL CHECK (reference_index >= 0),
  word_id text NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (phrase_id, language, position, reference_index),
  UNIQUE (phrase_id, language, position, word_id),
  FOREIGN KEY (phrase_id, language, position) REFERENCES phrase_tokens(phrase_id, language, position) ON DELETE CASCADE
);
CREATE INDEX phrase_referenced_word_idx ON phrase_token_words(word_id);
