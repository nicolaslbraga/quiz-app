CREATE TABLE attempts (
  user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  quiz_id integer NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  current_index integer NOT NULL,
  elapsed_seconds integer NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, quiz_id)
);

CREATE TABLE results (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  quiz_id integer NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  correct_option_ids jsonb NOT NULL,
  correct_count integer NOT NULL,
  total integer NOT NULL,
  elapsed_seconds integer NOT NULL,
  finished_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX results_user_id ON results (user_id, finished_at DESC);

CREATE TABLE ratings (
  user_id integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  quiz_id integer NOT NULL REFERENCES quizzes (id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  PRIMARY KEY (user_id, quiz_id)
);

CREATE INDEX ratings_quiz_id ON ratings (quiz_id);
