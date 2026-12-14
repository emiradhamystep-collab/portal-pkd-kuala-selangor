-- Cloudflare D1 migration: room booking module
CREATE TABLE IF NOT EXISTS room_bookings (
  id TEXT PRIMARY KEY,
  applicant_name TEXT NOT NULL,
  room TEXT NOT NULL CHECK (room IN ('Bilik Mesyuarat','Bilik Seminar')),
  purpose TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  attendees INTEGER NOT NULL CHECK (attendees > 0),
  pic TEXT NOT NULL,
  approver TEXT NOT NULL,
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Menunggu Kelulusan'
    CHECK (status IN ('Menunggu Kelulusan','Lulus','Gagal')),
  decision_note TEXT DEFAULT '',
  decided_by TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_room_bookings_date_room
  ON room_bookings (booking_date, room, status);
CREATE TABLE IF NOT EXISTS room_booking_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT DEFAULT '',
  changed_by TEXT DEFAULT '',
  changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES room_bookings(id)
);
CREATE INDEX IF NOT EXISTS idx_room_booking_history_booking
  ON room_booking_history (booking_id, changed_at);
