CREATE TABLE calendar_sequences (
  activity_type text NOT NULL CHECK (activity_type IN ('weekdays','months')),
  position integer NOT NULL CHECK (position >= 0 AND ((activity_type='weekdays' AND position < 7) OR (activity_type='months' AND position < 12))),
  word_id text NOT NULL REFERENCES concepts(id),
  PRIMARY KEY(activity_type,position),
  UNIQUE(activity_type,word_id)
);

CREATE TABLE clock_phrases (
  hour integer NOT NULL CHECK (hour BETWEEN 1 AND 12),
  minute integer NOT NULL CHECK (minute IN (0,15,30,45)),
  language text NOT NULL CHECK (language IN ('en','de','it','fr','es')),
  phrase text NOT NULL CHECK (length(phrase) BETWEEN 1 AND 160),
  PRIMARY KEY(hour,minute,language)
);

CREATE TABLE clock_word_links (
  hour integer NOT NULL,
  minute integer NOT NULL,
  language text NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  start_offset integer NOT NULL CHECK (start_offset >= 0),
  end_offset integer NOT NULL CHECK (end_offset > start_offset),
  word_id text NOT NULL REFERENCES concepts(id),
  PRIMARY KEY(hour,minute,language,position),
  FOREIGN KEY(hour,minute,language) REFERENCES clock_phrases(hour,minute,language) ON DELETE CASCADE
);
