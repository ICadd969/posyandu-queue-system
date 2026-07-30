-- ==================================================================
-- POSYANDU QUEUE MANAGEMENT SYSTEM - SEED DATA
-- ==================================================================

-- Insert sample schedule (Upcoming Posyandu schedule next month)
INSERT INTO public.schedules (id, title, activity_date, start_time, end_time, quota, status)
VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Posyandu Balita Melati - Agustus 2026', CURRENT_DATE + INTERVAL '10 days', '08:00:00', '11:30:00', 30, 'Open'),
  ('a1000000-0000-0000-0000-000000000002', 'Posyandu Imunisasi & Gizi Mawar - September 2026', CURRENT_DATE + INTERVAL '40 days', '08:30:00', '12:00:00', 50, 'Open'),
  ('a1000000-0000-0000-0000-000000000003', 'Posyandu Rutin Melati - Juli 2026', CURRENT_DATE - INTERVAL '15 days', '08:00:00', '11:00:00', 25, 'Closed')
ON CONFLICT (id) DO NOTHING;
