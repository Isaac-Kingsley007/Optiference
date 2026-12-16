CREATE TABLE IF NOT EXISTS intake_rate (
  bucket timestamptz NOT NULL,
  client text NOT NULL,
  calls integer NOT NULL CHECK (calls BETWEEN 1 AND 4),
  PRIMARY KEY (bucket, client)
);

CREATE TABLE IF NOT EXISTS intake_daily (
  day date PRIMARY KEY,
  micros integer NOT NULL CHECK (micros BETWEEN 0 AND 5000000)
);

CREATE TABLE IF NOT EXISTS intake_reservations (
  id uuid PRIMARY KEY,
  day date NOT NULL REFERENCES intake_daily(day),
  micros integer NOT NULL CHECK (micros > 0)
);
