CREATE TABLE IF NOT EXISTS saved_reports (
  id uuid PRIMARY KEY,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_leads (
  id uuid PRIMARY KEY,
  report_id uuid NOT NULL REFERENCES saved_reports(id),
  email text NOT NULL,
  company text,
  role text,
  spend_band text,
  delivered_at timestamptz,
  delivery_started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (report_id, email)
);

CREATE TABLE IF NOT EXISTS report_interests (
  report_id uuid NOT NULL REFERENCES saved_reports(id),
  email text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('price-alert', 'meterline-call')),
  consented_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, email, kind)
);

ALTER TABLE saved_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_interests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON saved_reports, report_leads, report_interests FROM PUBLIC;
