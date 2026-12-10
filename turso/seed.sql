-- ==================================================================
-- POSYANDU QUEUE MANAGEMENT SYSTEM - TURSO SEED DATA (SAMPLE)
-- Catatan: Aplikasi juga otomatis membuat skema & seed akun demo
-- (dengan password hash scrypt yang valid) saat pertama kali diakses.
-- ==================================================================

INSERT OR IGNORE INTO schedules (id, title, activity_date, start_time, end_time, quota, status)
VALUES
  ('sched-401', 'Posyandu Balita Melati - Agustus 2026', date('now', '+10 days'), '08:00:00', '11:30:00', 30, 'Open'),
  ('sched-402', 'Posyandu Imunisasi & Gizi Mawar - September 2026', date('now', '+35 days'), '08:30:00', '12:00:00', 50, 'Open'),
  ('sched-403', 'Posyandu Melati - Juli 2026', date('now', '-15 days'), '08:00:00', '11:00:00', 25, 'Closed');
