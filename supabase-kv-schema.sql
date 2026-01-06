-- =============================================
-- SCHEDULE-X - STRUCTURE NoSQL KEY-VALUE
-- =============================================
-- Une seule table kv_store avec des collections JSON
-- Chaque clé = une collection, chaque valeur = tableau de documents
-- =============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLE PRINCIPALE: KV_STORE (Key-Value Store)
-- =============================================
CREATE TABLE IF NOT EXISTS kv_store (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '[]'
);

-- Enable RLS
ALTER TABLE kv_store ENABLE ROW LEVEL SECURITY;

-- Policy permissive
DROP POLICY IF EXISTS "Allow all on kv_store" ON kv_store;
CREATE POLICY "Allow all on kv_store" ON kv_store FOR ALL USING (true) WITH CHECK (true);

-- =============================================
-- SEED DATA: Collections initiales
-- =============================================

-- Event Types (PHOTO / VIDEO)
INSERT INTO kv_store (key, value) VALUES (
  'event_types',
  '[
    {"id": "photo", "code": "PHOTO", "label": "Photography", "active": true},
    {"id": "video", "code": "VIDEO", "label": "Video Production", "active": true}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Clients
INSERT INTO kv_store (key, value) VALUES (
  'clients',
  '[
    {"id": "client-1", "name": "Directorate-General for Health & Food Safety", "email": "clara.zhend@ec-prototype.eu", "phone": "+32 2 299 1111", "category": "DG"},
    {"id": "client-2", "name": "DG COMM", "category": "Internal"},
    {"id": "client-3", "name": "European Parliament", "category": "Institution"},
    {"id": "client-4", "name": "EBS News", "category": "Media"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Equipment / Resources
INSERT INTO kv_store (key, value) VALUES (
  'equipment',
  '[
    {"id": "eq-1", "icon": "camera", "job": "photo", "room": "Studio A"},
    {"id": "eq-2", "icon": "video", "job": "video", "room": "TV Studio 1"},
    {"id": "eq-3", "icon": "mic", "job": "audio", "room": "Radio Studio"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Rooms
INSERT INTO kv_store (key, value) VALUES (
  'rooms',
  '[
    {"id": "room-1", "name": "EC AV Production", "capacity": 50, "location": "Berlaymont"},
    {"id": "room-2", "name": "Edit 1", "capacity": 4, "location": "Berlaymont"},
    {"id": "room-3", "name": "TV Studio 1", "capacity": 20, "location": "Berlaymont"},
    {"id": "room-4", "name": "TV Studio 2", "capacity": 20, "location": "Berlaymont"},
    {"id": "room-5", "name": "Radio Studio", "capacity": 6, "location": "Berlaymont"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Staff
INSERT INTO kv_store (key, value) VALUES (
  'staff',
  '[
    {"id": "staff-1", "name": "Nina Paterson", "role": "Photographer", "email": "nina.paterson@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=nina", "active": true},
    {"id": "staff-2", "name": "Sigrid Johansson", "role": "Photographer", "email": "sigrid.johansson@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=sigrid", "active": true},
    {"id": "staff-3", "name": "Astrid Lindgren", "role": "Video Editor", "email": "astrid.lindgren@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=astrid", "active": true},
    {"id": "staff-4", "name": "Michael Schmidt", "role": "Director", "email": "michael.schmidt@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=michael", "active": true},
    {"id": "staff-5", "name": "Cyril Dumont", "role": "Sound Engineer", "email": "cyril.dumont@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=cyril", "active": true},
    {"id": "staff-6", "name": "Rochelle", "role": "Videographer", "email": "rochelle@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=rochelle", "active": true},
    {"id": "staff-7", "name": "Yang Mao", "role": "Photographer", "email": "yang.mao@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=yangmao", "active": true},
    {"id": "staff-8", "name": "Mariana Ionescu", "role": "Cameraman", "email": "mariana.ionescu@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=mariana", "active": true},
    {"id": "staff-9", "name": "Pierre Dubois", "role": "Videographer", "email": "pierre.dubois@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=pierre", "active": true},
    {"id": "staff-10", "name": "Elena Rodriguez", "role": "Lighting Technician", "email": "elena.rodriguez@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=elena", "active": true},
    {"id": "staff-11", "name": "Thomas Anderson", "role": "Producer", "email": "thomas.anderson@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=thomas", "active": true},
    {"id": "staff-12", "name": "Sophie Laurent", "role": "Technical Assistant", "email": "sophie.laurent@ec.europa.eu", "avatar": "https://i.pravatar.cc/150?u=sophie", "active": true}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Resources (pour le calendrier)
INSERT INTO kv_store (key, value) VALUES (
  'resources',
  '[
    {"id": "unassigned-photo", "type": "photo", "name": "Unassigned", "order": 0},
    {"id": "photo-1", "type": "photo", "name": "Photograph 1", "order": 1},
    {"id": "photo-2", "type": "photo", "name": "Photograph 2", "order": 2},
    {"id": "photo-3", "type": "photo", "name": "Photograph 3", "order": 3},
    {"id": "photo-4", "type": "photo", "name": "Photograph 4", "order": 4},
    {"id": "photo-5", "type": "photo", "name": "Photograph 5", "order": 5},
    {"id": "photo-6", "type": "photo", "name": "Photograph 6", "order": 6},
    {"id": "unassigned-video", "type": "video", "name": "Unassigned", "order": 0},
    {"id": "tv-studio-1", "type": "studio", "name": "TV Studio 1", "order": 1},
    {"id": "tv-studio-2", "type": "studio", "name": "TV Studio 2", "order": 2},
    {"id": "radio-studio", "type": "studio", "name": "Radio Studio", "order": 3},
    {"id": "ec-av", "type": "video", "name": "EC AV Production", "order": 4},
    {"id": "edit-1", "type": "video", "name": "Edit 1", "order": 5},
    {"id": "edit-2", "type": "video", "name": "Edit 2", "order": 6},
    {"id": "edit-3", "type": "video", "name": "Edit 3", "order": 7},
    {"id": "edit-4", "type": "video", "name": "Edit 4", "order": 8},
    {"id": "eng-1-p2", "type": "equipment", "name": "ENG 1 (P2)", "order": 9},
    {"id": "eng-2-fs700", "type": "equipment", "name": "ENG 2 (FS700)", "order": 10},
    {"id": "eng-3-canon", "type": "equipment", "name": "ENG 3 (CANON)", "order": 11},
    {"id": "remote-press", "type": "video", "name": "REMOTE PRESS", "order": 12},
    {"id": "remote-vip", "type": "video", "name": "REMOTE VIP", "order": 13},
    {"id": "labo", "type": "video", "name": "LABO", "order": 14}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Events (Work Orders) - Structure document complète avec données de démo
INSERT INTO kv_store (key, value) VALUES (
  'events',
  '[
    {
      "id": "evt-001",
      "code": "EVT-001",
      "eventType": "photo",
      "status": "new",
      "title": "Interview with Commissioner Vestager",
      "shortTitle": "Interview Vestager",
      "description": "Photo coverage of the interview with Commissioner Vestager",
      "startAt": "2025-12-16T09:00:00",
      "endAt": "2025-12-16T13:00:00",
      "resourceId": "unassigned-photo",
      "client": {"id": "client-2", "name": "DG COMM"},
      "commissioner": {"id": "comm-1", "name": "Jean Dupont"},
      "location": {"id": "loc-1", "name": "Berlaymont"},
      "room": {"id": "room-1", "name": "Press Room"},
      "staffAssignments": [
        {"staffId": "staff-6", "staffName": "Rochelle", "role": "Videographer", "isMain": true}
      ],
      "personalities": [{"id": "pers-1", "name": "Commissioner Vestager", "role": "Subject"}],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-002",
      "code": "EVT-002",
      "eventType": "photo",
      "status": "new",
      "title": "Interview with Commissioner Vestager (Copy)",
      "shortTitle": "Interview Vestager Copy",
      "description": "Additional photo session",
      "startAt": "2025-12-16T15:00:00",
      "endAt": "2025-12-16T16:00:00",
      "resourceId": "unassigned-photo",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-7", "staffName": "Yang Mao", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-003",
      "code": "EVT-003",
      "eventType": "photo",
      "status": "confirmed",
      "title": "FT Connect Europe Forum 2025",
      "shortTitle": "FT Connect Forum",
      "description": "Photo coverage of the Financial Times Connect Europe Forum",
      "startAt": "2025-12-16T05:00:00",
      "endAt": "2025-12-16T12:00:00",
      "resourceId": "photo-1",
      "client": {"id": "client-4", "name": "Financial Times"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-004",
      "code": "EVT-004",
      "eventType": "photo",
      "status": "confirmed",
      "title": "FT Connect Europe Forum 2025 (Copy)",
      "shortTitle": "FT Connect Copy",
      "description": "Additional coverage",
      "startAt": "2025-12-16T06:00:00",
      "endAt": "2025-12-16T10:00:00",
      "resourceId": "photo-1",
      "client": {"id": "client-4", "name": "Financial Times"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-005",
      "code": "EVT-005",
      "eventType": "photo",
      "status": "confirmed",
      "title": "FT Connect Europe Forum 2025 (Copy) (Copy)",
      "shortTitle": "FT Connect Copy 2",
      "description": "Third coverage session",
      "startAt": "2025-12-16T07:00:00",
      "endAt": "2025-12-16T11:00:00",
      "resourceId": "photo-1",
      "client": {"id": "client-4", "name": "Financial Times"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-006",
      "code": "EVT-006",
      "eventType": "photo",
      "status": "confirmed",
      "title": "FT Connect Europe Forum 2025 (Copy)",
      "shortTitle": "FT Connect Dec 21",
      "description": "Forum coverage December 21",
      "startAt": "2025-12-21T06:00:00",
      "endAt": "2025-12-21T10:00:00",
      "resourceId": "photo-1",
      "client": {"id": "client-4", "name": "Financial Times"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-007",
      "code": "EVT-007",
      "eventType": "photo",
      "status": "confirmed",
      "title": "FT Connect Europe Forum 2025 (Copy) (Copy)",
      "shortTitle": "FT Connect Dec 21 v2",
      "description": "Additional forum coverage",
      "startAt": "2025-12-21T08:00:00",
      "endAt": "2025-12-21T12:00:00",
      "resourceId": "photo-1",
      "client": {"id": "client-4", "name": "Financial Times"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Photographer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-008",
      "code": "EVT-008",
      "eventType": "photo",
      "status": "new",
      "title": "Interview with Commissioner Vestager (Copy)",
      "shortTitle": "Interview Vestager h2",
      "description": "Second interview session",
      "startAt": "2025-12-17T14:00:00",
      "endAt": "2025-12-17T15:00:00",
      "resourceId": "photo-2",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-7", "staffName": "Yang Mao", "role": "Photographer", "isMain": true}
      ],
      "personalities": [{"id": "pers-1", "name": "Commissioner Vestager", "role": "Subject"}],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-009",
      "code": "EVT-009",
      "eventType": "video",
      "status": "new",
      "title": "Interview with Commissioner Vestager",
      "shortTitle": "Video Interview Vestager",
      "description": "Video recording of interview with Commissioner Vestager",
      "startAt": "2025-12-16T09:00:00",
      "endAt": "2025-12-16T13:00:00",
      "resourceId": "unassigned-video",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-6", "staffName": "Rochelle", "role": "Videographer", "isMain": true}
      ],
      "personalities": [{"id": "pers-1", "name": "Commissioner Vestager", "role": "Subject"}],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-010",
      "code": "EVT-010",
      "eventType": "video",
      "status": "confirmed",
      "title": "Press Briefing on EU Initiatives",
      "shortTitle": "Press Briefing EU",
      "description": "Video coverage of press briefing on new EU initiatives",
      "startAt": "2025-12-17T09:00:00",
      "endAt": "2025-12-17T12:00:00",
      "resourceId": "unassigned-video",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-5", "staffName": "Cyril Dumont", "role": "Cameraman", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-011",
      "code": "EVT-011",
      "eventType": "video",
      "status": "new",
      "title": "Interview with Commissioner Benoît Vandermeer",
      "shortTitle": "Interview Vandermeer",
      "description": "Full day video interview with Commissioner Benoît Vandermeer",
      "startAt": "2025-12-18T09:00:00",
      "endAt": "2025-12-18T17:00:00",
      "resourceId": "edit-2",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-8", "staffName": "Mariana Ionescu", "role": "Cameraman", "isMain": true}
      ],
      "personalities": [{"id": "pers-2", "name": "Commissioner Benoît Vandermeer", "role": "Subject"}],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-012",
      "code": "EVT-012",
      "eventType": "video",
      "status": "confirmed",
      "title": "EC AV Production Session",
      "shortTitle": "EC AV Session",
      "description": "Regular AV production session",
      "startAt": "2025-12-16T10:00:00",
      "endAt": "2025-12-16T14:00:00",
      "resourceId": "ec-av",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-013",
      "code": "EVT-013",
      "eventType": "video",
      "status": "unconfirmed",
      "title": "TV Studio Recording",
      "shortTitle": "TV Studio Rec",
      "description": "Studio recording for documentary",
      "startAt": "2025-12-17T14:00:00",
      "endAt": "2025-12-17T18:00:00",
      "resourceId": "tv-studio-1",
      "client": {"id": "client-4", "name": "EBS News"},
      "staffAssignments": [
        {"staffId": "staff-1", "staffName": "Nina Paterson", "role": "Videographer", "isMain": true},
        {"staffId": "staff-5", "staffName": "Cyril Dumont", "role": "Sound Engineer", "isMain": false}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-014",
      "code": "EVT-014",
      "eventType": "video",
      "status": "confirmed",
      "title": "Radio Interview",
      "shortTitle": "Radio Int",
      "description": "Radio interview recording",
      "startAt": "2025-12-18T10:00:00",
      "endAt": "2025-12-18T11:30:00",
      "resourceId": "radio-studio",
      "client": {"id": "client-3", "name": "European Parliament"},
      "staffAssignments": [
        {"staffId": "staff-5", "staffName": "Cyril Dumont", "role": "Sound Engineer", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    },
    {
      "id": "evt-015",
      "code": "EVT-015",
      "eventType": "video",
      "status": "new",
      "title": "ENG Field Recording",
      "shortTitle": "ENG Field",
      "description": "External field recording with ENG equipment",
      "startAt": "2025-12-19T08:00:00",
      "endAt": "2025-12-19T16:00:00",
      "resourceId": "eng-1-p2",
      "client": {"id": "client-2", "name": "DG COMM"},
      "staffAssignments": [
        {"staffId": "staff-4", "staffName": "Michael Schmidt", "role": "Director", "isMain": true}
      ],
      "personalities": [],
      "pNumbers": [],
      "attachments": [],
      "createdAt": "2024-12-15T08:00:00",
      "updatedAt": "2024-12-15T08:00:00"
    }
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Roles
INSERT INTO kv_store (key, value) VALUES (
  'roles',
  '[
    {"id": "role-1", "code": "photographer", "label": "Photographer", "isMainRole": true},
    {"id": "role-2", "code": "videographer", "label": "Videographer", "isMainRole": true},
    {"id": "role-3", "code": "cameraman", "label": "Cameraman", "isMainRole": true},
    {"id": "role-4", "code": "director", "label": "Director", "isMainRole": true},
    {"id": "role-5", "code": "producer", "label": "Producer", "isMainRole": true},
    {"id": "role-6", "code": "sound_engineer", "label": "Sound Engineer", "isMainRole": false},
    {"id": "role-7", "code": "lighting_technician", "label": "Lighting Technician", "isMainRole": false},
    {"id": "role-8", "code": "video_editor", "label": "Video Editor", "isMainRole": false},
    {"id": "role-9", "code": "technical_assistant", "label": "Technical Assistant", "isMainRole": false},
    {"id": "role-10", "code": "production_assistant", "label": "Production Assistant", "isMainRole": false},
    {"id": "role-11", "code": "broadcast_engineer", "label": "Broadcast Engineer", "isMainRole": false},
    {"id": "role-12", "code": "journalist", "label": "Journalist", "isMainRole": false},
    {"id": "role-13", "code": "presenter", "label": "Presenter", "isMainRole": false},
    {"id": "role-14", "code": "graphic_designer", "label": "Graphic Designer", "isMainRole": false},
    {"id": "role-15", "code": "web_developer", "label": "Web Developer", "isMainRole": false},
    {"id": "role-16", "code": "social_media_manager", "label": "Social Media Manager", "isMainRole": false}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Statuses
INSERT INTO kv_store (key, value) VALUES (
  'statuses',
  '[
    {"id": "new", "label": "Draft", "description": "Newly Created Booking", "color": "#E040FB"},
    {"id": "unconfirmed", "label": "Unconfirmed", "description": "Pending confirmation", "color": "#FFB300"},
    {"id": "confirmed_without_resource", "label": "Confirmed no resource", "description": "Awaiting Review", "color": "#00E676"},
    {"id": "confirmed", "label": "Confirmed", "description": "Confirmed (will sync with Beluga)", "color": "#00C853"},
    {"id": "completed", "label": "Completed", "description": "Booking completed", "color": "#2979FF"},
    {"id": "cancelled", "label": "Cancelled", "description": "Booking Cancelled", "color": "#BDBDBD"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Locations
INSERT INTO kv_store (key, value) VALUES (
  'locations',
  '[
    {"id": "loc-1", "name": "Berlaymont", "address": "Rue de la Loi 200, 1049 Brussels"},
    {"id": "loc-2", "name": "Charlemagne", "address": "Rue de la Loi 170, 1040 Brussels"},
    {"id": "loc-3", "name": "Strasbourg", "address": "1 Avenue du Président Robert Schuman, 67000 Strasbourg"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Commissioners
INSERT INTO kv_store (key, value) VALUES (
  'commissioners',
  '[
    {"id": "comm-1", "fullName": "Jean Dupont", "service": "Press Office", "clientId": "client-2"},
    {"id": "comm-2", "fullName": "Marie Martin", "service": "Cabinet", "clientId": "client-1"},
    {"id": "comm-3", "fullName": "Peter Schmidt", "service": "External Relations", "clientId": "client-3"}
  ]'::jsonb
) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- =============================================
-- DONE!
-- =============================================
