-- Existing short and replicated fictional IDs remain stable.
-- Modern 128-bit IDs are unique even across owners within this database.
CREATE UNIQUE INDEX IF NOT EXISTS modern_citizen_id_unique ON citizens(id) WHERE length(id)=39 AND substr(id,1,4)='NID-';
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS modern_organization_id_unique ON organizations(id) WHERE length(id)=39 AND substr(id,1,4)='ORG-';
