-- =============================================
-- MERMAID CALENDAR - SUPABASE SCHEMA
-- =============================================
-- Run this SQL in Supabase: Dashboard > SQL Editor > New Query
-- Based on the Mermaid ERD diagram
-- =============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- LOOKUP / REFERENCE TABLES
-- =============================================

-- CLIENTS
CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- COMMISSIONERS
CREATE TABLE IF NOT EXISTS commissioners (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  service TEXT,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- LOCATIONS
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROOMS
CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  location_id INTEGER REFERENCES locations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RESOURCES (Photographers, Studios, Equipment)
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,  -- String ID as per your model
  type TEXT NOT NULL CHECK (type IN ('photo', 'video', 'equipment', 'studio')),
  name TEXT NOT NULL,
  location_id INTEGER REFERENCES locations(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}',  -- NoSQL-like flexible data
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STAFF
CREATE TABLE IF NOT EXISTS staff (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}',  -- Additional flexible data
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROLES
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  is_main_role BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PERSONALITIES (VIPs, Commissioners, etc.)
CREATE TABLE IF NOT EXISTS personalities (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  position TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CONTENT P-NUMBERS
CREATE TABLE IF NOT EXISTS content_p_numbers (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  beluga_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CR REQUESTS
CREATE TABLE IF NOT EXISTS cr_requests (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  media_title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PUBLICATION STATUSES
CREATE TABLE IF NOT EXISTS publication_statuses (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- MAIN TABLE: WORK ORDERS
-- =============================================

CREATE TABLE IF NOT EXISTS work_orders (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'confirmed', 'cancelled', 'completed')),
  genre TEXT,
  type TEXT,
  job TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  
  -- Main resource (denormalized for quick access)
  main_resource_type TEXT,
  main_resource_id TEXT REFERENCES resources(id) ON DELETE SET NULL,
  main_resource_name TEXT,
  
  -- Foreign keys
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  commissioner_id INTEGER REFERENCES commissioners(id) ON DELETE SET NULL,
  location_id INTEGER REFERENCES locations(id) ON DELETE SET NULL,
  room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
  content_p_number_id INTEGER REFERENCES content_p_numbers(id) ON DELETE SET NULL,
  cr_request_id INTEGER REFERENCES cr_requests(id) ON DELETE SET NULL,
  publication_status_id INTEGER REFERENCES publication_statuses(id) ON DELETE SET NULL,
  
  -- Notes
  internal_notes TEXT,
  
  -- Beluga sync
  sync_with_beluga BOOLEAN DEFAULT false,
  update_id_with_beluga BOOLEAN DEFAULT false,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- WORK ORDER TRANSLATIONS (i18n)
-- =============================================

CREATE TABLE IF NOT EXISTS work_order_translations (
  id SERIAL PRIMARY KEY,
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL DEFAULT 'en',
  title TEXT,
  short_title TEXT,
  description TEXT,
  info_to_photographers TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(work_order_id, language_code)
);

-- =============================================
-- WORK ORDER STAFF ASSIGNMENTS
-- =============================================

CREATE TABLE IF NOT EXISTS work_order_staff_assignments (
  id SERIAL PRIMARY KEY,
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL,
  is_main BOOLEAN DEFAULT false,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  notes TEXT,
  
  -- Side roles stored as JSONB array for NoSQL flexibility
  side_role_ids JSONB DEFAULT '[]',
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- WORK ORDER PERSONALITIES
-- =============================================

CREATE TABLE IF NOT EXISTS work_order_personalities (
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  personality_id INTEGER NOT NULL REFERENCES personalities(id) ON DELETE CASCADE,
  role_in_event TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (work_order_id, personality_id)
);

-- =============================================
-- CONTENT ITEMS
-- =============================================

CREATE TABLE IF NOT EXISTS content_items (
  id SERIAL PRIMARY KEY,
  work_order_id INTEGER NOT NULL REFERENCES work_orders(id) ON DELETE CASCADE,
  content_p_number_id INTEGER REFERENCES content_p_numbers(id) ON DELETE SET NULL,
  language_code TEXT DEFAULT 'en',
  title TEXT,
  description TEXT,
  is_main BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_work_orders_start ON work_orders(start_at);
CREATE INDEX IF NOT EXISTS idx_work_orders_end ON work_orders(end_at);
CREATE INDEX IF NOT EXISTS idx_work_orders_resource ON work_orders(main_resource_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_client ON work_orders(client_id);
CREATE INDEX IF NOT EXISTS idx_resources_type ON resources(type);
CREATE INDEX IF NOT EXISTS idx_staff_active ON staff(active);
CREATE INDEX IF NOT EXISTS idx_assignments_work_order ON work_order_staff_assignments(work_order_id);
CREATE INDEX IF NOT EXISTS idx_assignments_staff ON work_order_staff_assignments(staff_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissioners ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE personalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_p_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cr_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE publication_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_order_personalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;

-- Allow all operations (adjust for production with proper auth)
CREATE POLICY "Allow all" ON clients FOR ALL USING (true);
CREATE POLICY "Allow all" ON commissioners FOR ALL USING (true);
CREATE POLICY "Allow all" ON locations FOR ALL USING (true);
CREATE POLICY "Allow all" ON rooms FOR ALL USING (true);
CREATE POLICY "Allow all" ON resources FOR ALL USING (true);
CREATE POLICY "Allow all" ON staff FOR ALL USING (true);
CREATE POLICY "Allow all" ON roles FOR ALL USING (true);
CREATE POLICY "Allow all" ON personalities FOR ALL USING (true);
CREATE POLICY "Allow all" ON content_p_numbers FOR ALL USING (true);
CREATE POLICY "Allow all" ON cr_requests FOR ALL USING (true);
CREATE POLICY "Allow all" ON publication_statuses FOR ALL USING (true);
CREATE POLICY "Allow all" ON work_orders FOR ALL USING (true);
CREATE POLICY "Allow all" ON work_order_translations FOR ALL USING (true);
CREATE POLICY "Allow all" ON work_order_staff_assignments FOR ALL USING (true);
CREATE POLICY "Allow all" ON work_order_personalities FOR ALL USING (true);
CREATE POLICY "Allow all" ON content_items FOR ALL USING (true);

-- =============================================
-- TRIGGER: Auto-update updated_at
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER work_orders_updated_at
  BEFORE UPDATE ON work_orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- =============================================
-- SEED DATA
-- =============================================

-- Publication Statuses
INSERT INTO publication_statuses (name) VALUES 
  ('Draft'),
  ('Pending Review'),
  ('Approved'),
  ('Published'),
  ('Archived')
ON CONFLICT (name) DO NOTHING;

-- Roles
INSERT INTO roles (code, label, is_main_role) VALUES
  ('photographer', 'Photographer', true),
  ('cameraman', 'Cameraman', true),
  ('director', 'Director', true),
  ('editor', 'Editor', false),
  ('sound', 'Sound Engineer', false),
  ('lighting', 'Lighting Technician', false),
  ('assistant', 'Assistant', false)
ON CONFLICT (code) DO NOTHING;

-- Sample Locations
INSERT INTO locations (name, address) VALUES
  ('Brussels HQ', 'Rue de la Loi 200, 1049 Brussels'),
  ('Strasbourg Office', '1 Avenue du Président Robert Schuman, 67000 Strasbourg'),
  ('Luxembourg Office', 'Plateau du Kirchberg, Luxembourg')
ON CONFLICT DO NOTHING;

-- Sample Resources (Photo)
INSERT INTO resources (id, type, name, location_id) VALUES
  ('unassigned-photo', 'photo', 'Unassigned', NULL),
  ('photo-1', 'photo', 'Photograph 1', 1),
  ('photo-2', 'photo', 'Photograph 2', 1),
  ('photo-3', 'photo', 'Photograph 3', 1),
  ('photo-4', 'photo', 'Photograph 4', 1),
  ('photo-5', 'photo', 'Photograph 5', 1),
  ('photo-6', 'photo', 'Photograph 6', 1)
ON CONFLICT (id) DO NOTHING;

-- Sample Resources (Video/Studios)
INSERT INTO resources (id, type, name, location_id) VALUES
  ('unassigned-video', 'video', 'Unassigned', NULL),
  ('tv-studio-1', 'studio', 'TV Studio 1', 1),
  ('tv-studio-2', 'studio', 'TV Studio 2', 1),
  ('radio-studio', 'studio', 'Radio Studio', 1),
  ('ec-av', 'video', 'EC AV Production', 1),
  ('edit-1', 'video', 'Edit 1', 1),
  ('edit-2', 'video', 'Edit 2', 1),
  ('edit-3', 'video', 'Edit 3', 1),
  ('edit-4', 'video', 'Edit 4', 1),
  ('eng-1-p2', 'equipment', 'ENG 1 (P2)', 1),
  ('eng-2-fs700', 'equipment', 'ENG 2 (FS700)', 1),
  ('eng-3-canon', 'equipment', 'ENG 3 (CANON)', 1),
  ('remote-press', 'video', 'REMOTE PRESS', 1),
  ('remote-vip', 'video', 'REMOTE VIP', 1),
  ('labo', 'video', 'LABO', 1)
ON CONFLICT (id) DO NOTHING;

-- Sample Staff
INSERT INTO staff (full_name, email, active) VALUES
  ('Nina Paterson', 'nina.paterson@ec.europa.eu', true),
  ('Sigrid Johansson', 'sigrid.johansson@ec.europa.eu', true),
  ('Astrid Lindgren', 'astrid.lindgren@ec.europa.eu', true),
  ('Greta Garbo', 'greta.garbo@ec.europa.eu', true),
  ('Michael Schmidt', 'michael.schmidt@ec.europa.eu', true),
  ('Cyril Dumont', 'cyril.dumont@ec.europa.eu', true),
  ('Roberto Rodriguez', 'roberto.rodriguez@ec.europa.eu', true)
ON CONFLICT DO NOTHING;

-- Sample Client
INSERT INTO clients (name, category) VALUES
  ('EBS News', 'Media'),
  ('DG COMM', 'Internal'),
  ('European Parliament', 'Institution')
ON CONFLICT DO NOTHING;

-- =============================================
-- DONE!
-- =============================================
-- Your database is ready. 
-- Now update the Angular services to use these tables.
