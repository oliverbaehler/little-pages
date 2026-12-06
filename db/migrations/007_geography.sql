CREATE TABLE geography_sources (
  id text PRIMARY KEY,
  metadata jsonb NOT NULL CHECK (jsonb_typeof(metadata)='object')
);
CREATE TABLE geography_regions (
  word_id text PRIMARY KEY REFERENCES concepts(id),
  kind text NOT NULL CHECK (kind IN ('canton','country')),
  code text NOT NULL CHECK (code ~ '^[A-Z]{2}$'),
  parent_id text REFERENCES geography_regions(word_id) DEFERRABLE INITIALLY DEFERRED,
  position integer NOT NULL CHECK (position > 0),
  continent text NOT NULL CHECK (continent IN ('Europe','Asia','Africa','North America','South America','Oceania')),
  center jsonb NOT NULL CHECK (jsonb_typeof(center)='array' AND jsonb_array_length(center)=2),
  geometry jsonb NOT NULL CHECK (geometry->>'type' IN ('Polygon','MultiPolygon')),
  source_id text NOT NULL REFERENCES geography_sources(id),
  UNIQUE(kind,code),
  UNIQUE(kind,position),
  CHECK ((kind='country' AND parent_id IS NULL) OR (kind='canton' AND parent_id='noun.country-ch'))
);
CREATE TABLE geography_symbols (
  word_id text PRIMARY KEY REFERENCES geography_regions(word_id),
  svg text NOT NULL CHECK (left(svg,4)='<svg' AND length(svg) BETWEEN 50 AND 1000000),
  sha256 text NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}$'),
  metadata jsonb NOT NULL CHECK (jsonb_typeof(metadata)='object' AND metadata->>'license' IS NOT NULL)
);
CREATE TABLE geography_backdrops (
  id text PRIMARY KEY,
  source_id text NOT NULL REFERENCES geography_sources(id),
  data jsonb NOT NULL CHECK (jsonb_typeof(data)='object')
);
