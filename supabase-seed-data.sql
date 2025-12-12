-- =============================================
-- SAMPLE DATA BASED ON SCREENSHOTS
-- Run this AFTER supabase-schema.sql
-- =============================================

-- =============================================
-- ADDITIONAL STAFF (only add if not exists)
-- =============================================
INSERT INTO staff (full_name, email, active) 
SELECT 'Artus de la Roche', 'artus.delaroche@ec.europa.eu', true
WHERE NOT EXISTS (SELECT 1 FROM staff WHERE full_name = 'Artus de la Roche');

INSERT INTO staff (full_name, email, active) 
SELECT 'Cedric Delmarche', 'cedric.delmarche@ec.europa.eu', true
WHERE NOT EXISTS (SELECT 1 FROM staff WHERE full_name = 'Cedric Delmarche');

-- =============================================
-- ADDITIONAL CLIENTS (only add if not exists)
-- =============================================
INSERT INTO clients (name, category) 
SELECT 'FT Connect', 'Media'
WHERE NOT EXISTS (SELECT 1 FROM clients WHERE name = 'FT Connect');

INSERT INTO clients (name, category) 
SELECT 'Team Helsinki', 'Government'
WHERE NOT EXISTS (SELECT 1 FROM clients WHERE name = 'Team Helsinki');

-- =============================================
-- COMMISSIONERS (only add if not exists)
-- =============================================
INSERT INTO commissioners (full_name, service, client_id) 
SELECT 'D. Suica', 'Mediterranean', (SELECT id FROM clients WHERE name = 'EBS News')
WHERE NOT EXISTS (SELECT 1 FROM commissioners WHERE full_name = 'D. Suica');

-- =============================================
-- ADDITIONAL LOCATIONS (only add if not exists)
-- =============================================
INSERT INTO locations (name, address) 
SELECT 'Centre Culturel Brugel', 'Rue des Cerisiers 123, Brussels'
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name = 'Centre Culturel Brugel');

-- =============================================
-- WORK ORDERS - Based on Screenshot Calendar (Week of Sept 22-28, 2025)
-- =============================================

-- Use current week for demo purposes
-- Day 1 (Monday) - Unassigned events
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR687', 'confirmed', 'Visit, Conference, Portrait, Activities', 'Photo', 
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00', 
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00', 
   'photo', 'unassigned-photo'),
  ('CR688', 'pending', 'Conference', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '07:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '09:00',
   'photo', 'unassigned-photo'),
  ('CR689', 'draft', 'Meeting', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   'photo', 'unassigned-photo'),
  ('CR690', 'confirmed', 'Commission', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '09:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '11:00',
   'photo', 'unassigned-photo');

-- Day 1 - Photograph 1
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR691', 'confirmed', 'Press', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   'photo', 'photo-1');

-- Day 2 (Tuesday) - Photograph 2
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR692', 'confirmed', 'Press Briefing', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '10:00',
   'photo', 'photo-2');

-- Day 2 - Photograph 3
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR693', 'confirmed', 'Press Briefing', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '10:00',
   'photo', 'photo-3');

-- Day 2 - Photograph 4
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR694', 'pending', 'Press Briefing', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '10:00',
   'photo', 'photo-4');

-- Day 3 (Wednesday) - Photograph 5
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR695', 'confirmed', 'Building Shot', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 3) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 3) + TIME '10:00',
   'photo', 'photo-5');

-- Day 2 - Photograph 6
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR696', 'confirmed', 'FT Connect Event', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '10:00',
   'photo', 'photo-6');

-- Day 6 (Saturday) - Photograph 1
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR697', 'confirmed', 'Press Conference', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 6) + TIME '09:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 6) + TIME '11:00',
   'photo', 'photo-1');

-- Day 6 - Photograph 5
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR698', 'pending', 'Interview', 'Photo',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 6) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 6) + TIME '10:00',
   'photo', 'photo-5');

-- =============================================
-- VIDEO WORK ORDERS (TV Studios, Edit rooms, etc.)
-- =============================================

-- Day 1 - Unassigned Video
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR700', 'pending', 'Brainstorming', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '07:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '09:00',
   'video', 'unassigned-video'),
  ('CR701', 'draft', 'Team Meeting', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '09:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '11:00',
   'video', 'unassigned-video'),
  ('CR702', 'confirmed', 'Commissioner Brief', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '12:00',
   'video', 'unassigned-video');

-- Day 1 - TV Studio 2
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR703', 'confirmed', 'Press Briefing', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   'studio', 'tv-studio-2');

-- Day 1 - Radio Studio
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR704', 'confirmed', 'Press Briefing', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   'studio', 'radio-studio');

-- Day 1 - EC AV Production
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR705', 'pending', 'Press Briefing', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 1) + TIME '10:00',
   'video', 'ec-av');

-- Day 2 - Edit 2
INSERT INTO work_orders (code, status, genre, type, start_at, end_at, main_resource_type, main_resource_id) VALUES
  ('CR706', 'confirmed', 'FT Connect Edit', 'Video',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '08:00',
   (CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::int + 2) + TIME '12:00',
   'video', 'edit-2');

-- =============================================
-- WORK ORDER TRANSLATIONS (Titles & Descriptions)
-- =============================================

-- Get work order IDs and add translations
INSERT INTO work_order_translations (work_order_id, language_code, title, short_title, description, info_to_photographers)
SELECT id, 'en', 'Participation of Henna Virkkunen, Executive Vice-President of the European Commission to the FT Connect Euro...', 
       'Participation...', 
       'Standing alongside Commissioner Henna Virkkunen during the Invent event — a moment highlighting Europe''s drive for innovation, digital sovereignty, and responsible technology. The conversation focused on the future of AI, competition...',
       '1. You arrive at Brussels Airport at 08:45 and report to Room 4554 to wait for the arrival of Henna Virkkunen
2. You move to Gate B10 at 09:10, coordinate briefly with the protocol team, and prepare your shooting position.
3. You photograph the official''s arrival, the greeting sequence, and the walk-through moments in the arrivals corridor.'
FROM work_orders WHERE code = 'CR687';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Brainstorming Session', 'Brainstorming...'
FROM work_orders WHERE code = 'CR688';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Team Meeting', 'Team Meetin...'
FROM work_orders WHERE code = 'CR689';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Commissioner Meeting', 'Commissione...'
FROM work_orders WHERE code = 'CR690';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Midday Press Conference', 'Midday Press...'
FROM work_orders WHERE code = 'CR691';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - Council', 'Press Briefing...'
FROM work_orders WHERE code = 'CR692';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - Parliament', 'Press Briefing...'
FROM work_orders WHERE code = 'CR693';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - Commission', 'Press Briefing...'
FROM work_orders WHERE code = 'CR694';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Lex Building Shot', 'Lex Building S...'
FROM work_orders WHERE code = 'CR695';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'FT Connect Event Coverage', 'FT Connect E...'
FROM work_orders WHERE code = 'CR696';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Conference - Weekend', 'Press Confere...'
FROM work_orders WHERE code = 'CR697';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Interview with Commissioner', 'Interview with...'
FROM work_orders WHERE code = 'CR698';

-- Video translations
INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Brainstorming Session', 'Brainstorming...'
FROM work_orders WHERE code = 'CR700';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Team Meeting - Video Dept', 'Team Meetin...'
FROM work_orders WHERE code = 'CR701';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Commissioner Briefing', 'Commissioner...'
FROM work_orders WHERE code = 'CR702';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - Live', 'Press Briefing...'
FROM work_orders WHERE code = 'CR703';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - Radio', 'Press Briefing...'
FROM work_orders WHERE code = 'CR704';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'Press Briefing - EC AV', 'Press Briefing...'
FROM work_orders WHERE code = 'CR705';

INSERT INTO work_order_translations (work_order_id, language_code, title, short_title)
SELECT id, 'en', 'FT Connect Edit Session', 'FT Connect E...'
FROM work_orders WHERE code = 'CR706';

-- =============================================
-- STAFF ASSIGNMENTS
-- =============================================

-- CR687 - Cedric Delmarche as main photographer
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR687' AND s.full_name = 'Cedric Delmarche' AND r.code = 'photographer';

-- CR688 - Sigrid Johansson
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR688' AND s.full_name = 'Sigrid Johansson' AND r.code = 'photographer';

-- CR689 - Astrid Lindgren
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR689' AND s.full_name = 'Astrid Lindgren' AND r.code = 'photographer';

-- CR690 - Greta Garbo
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR690' AND s.full_name = 'Greta Garbo' AND r.code = 'photographer';

-- CR691 - Michael Schmidt
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR691' AND s.full_name = 'Michael Schmidt' AND r.code = 'photographer';

-- CR692, CR693, CR694 - Cyril Dumont
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code IN ('CR692', 'CR693', 'CR694') AND s.full_name = 'Cyril Dumont' AND r.code = 'photographer';

-- CR695 - Artus de la Roche
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR695' AND s.full_name = 'Artus de la Roche' AND r.code = 'photographer';

-- CR696 - Nina Paterson
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR696' AND s.full_name = 'Nina Paterson' AND r.code = 'photographer';

-- CR697 - Roberto Rodriguez
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR697' AND s.full_name = 'Roberto Rodriguez' AND r.code = 'photographer';

-- CR698 - Michael Schmidt
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR698' AND s.full_name = 'Michael Schmidt' AND r.code = 'photographer';

-- Video assignments - Cyril Dumont as cameraman
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code IN ('CR703', 'CR704', 'CR705') AND s.full_name = 'Cyril Dumont' AND r.code = 'cameraman';

-- CR706 - Nina Paterson
INSERT INTO work_order_staff_assignments (work_order_id, staff_id, role_id, is_main, start_at, end_at)
SELECT wo.id, s.id, r.id, true, wo.start_at, wo.end_at
FROM work_orders wo, staff s, roles r
WHERE wo.code = 'CR706' AND s.full_name = 'Nina Paterson' AND r.code = 'editor';

-- =============================================
-- P-NUMBERS (Content references)
-- =============================================
INSERT INTO content_p_numbers (code, beluga_id) VALUES
  ('P-067889', 'BLG-067889'),
  ('P-067890', 'BLG-067890'),
  ('P-067891', 'BLG-067891')
ON CONFLICT DO NOTHING;

-- =============================================
-- CONTENT ITEMS linked to CR687
-- =============================================
INSERT INTO content_items (work_order_id, content_p_number_id, language_code, title, description, is_main)
SELECT wo.id, pn.id, 'en', 
       'Lorem ipsum dolor sit amet consectetur. Euismod massa sed lobortis maecenas sagittis donec dignissim eget sed.',
       'Main content item', true
FROM work_orders wo, content_p_numbers pn
WHERE wo.code = 'CR687' AND pn.code = 'P-067889';

INSERT INTO content_items (work_order_id, content_p_number_id, language_code, title, description, is_main)
SELECT wo.id, pn.id, 'en', 
       'Message of good wishes for the team FT of Helsinki',
       'Secondary content', false
FROM work_orders wo, content_p_numbers pn
WHERE wo.code = 'CR687' AND pn.code = 'P-067890';

INSERT INTO content_items (work_order_id, content_p_number_id, language_code, title, description, is_main)
SELECT wo.id, pn.id, 'en', 
       'Message of good wishes for the team GDR of Helsinki',
       'Tertiary content', false
FROM work_orders wo, content_p_numbers pn
WHERE wo.code = 'CR687' AND pn.code = 'P-067891';

-- =============================================
-- Done! Verify with:
-- SELECT wo.code, wot.title, s.full_name, wo.status 
-- FROM work_orders wo 
-- LEFT JOIN work_order_translations wot ON wo.id = wot.work_order_id
-- LEFT JOIN work_order_staff_assignments wosa ON wo.id = wosa.work_order_id AND wosa.is_main = true
-- LEFT JOIN staff s ON wosa.staff_id = s.id
-- ORDER BY wo.start_at;
-- =============================================
