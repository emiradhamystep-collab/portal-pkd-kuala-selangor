PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  reference_no TEXT NOT NULL UNIQUE,
  applicant_name TEXT NOT NULL,
  application_type TEXT NOT NULL,
  received_date TEXT NOT NULL,
  updated_date TEXT,
  decision_date TEXT,
  status TEXT NOT NULL DEFAULT 'Dalam Proses'
    CHECK (status IN ('Dalam Proses','Lulus','Gagal')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  modified_at TEXT NOT NULL,
  is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0,1))
);

CREATE TABLE IF NOT EXISTS application_history (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL,
  action TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  summary TEXT NOT NULL DEFAULT '',
  changed_by TEXT NOT NULL,
  changed_at TEXT NOT NULL,
  FOREIGN KEY (application_id) REFERENCES applications(id)
);

CREATE INDEX IF NOT EXISTS idx_app_status ON applications(status,is_deleted);
CREATE INDEX IF NOT EXISTS idx_app_received ON applications(received_date);
CREATE INDEX IF NOT EXISTS idx_app_reference ON applications(reference_no);
CREATE INDEX IF NOT EXISTS idx_history_app ON application_history(application_id,changed_at);
