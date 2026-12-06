CREATE TABLE nature_photos (
  id text PRIMARY KEY,
  word_id text NOT NULL REFERENCES concepts(id),
  kind text NOT NULL CHECK (kind IN ('leaf', 'tree')),
  scientific_name text NOT NULL,
  file_path text NOT NULL,
  source_url text NOT NULL,
  original_url text NOT NULL,
  author text NOT NULL,
  credit text NOT NULL,
  title text NOT NULL,
  license text NOT NULL,
  license_url text NOT NULL,
  changes text NOT NULL,
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  sha256 text NOT NULL CHECK (length(sha256) = 64),
  UNIQUE (word_id, kind)
);
