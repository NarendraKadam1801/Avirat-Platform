-- Globally unique within this sovereign database. Reserved numbers are never deleted.
CREATE TABLE IF NOT EXISTS identifier_allocations (
 id TEXT PRIMARY KEY CHECK(length(id)=16 AND id NOT GLOB '*[^0-9]*'),
 kind TEXT NOT NULL CHECK(kind IN ('NID','ORG')),
 allocated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS compact_citizen_id_unique ON citizens(id) WHERE length(id)=16 AND id NOT GLOB '*[^0-9]*';
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS compact_organization_id_unique ON organizations(id) WHERE length(id)=16 AND id NOT GLOB '*[^0-9]*';
