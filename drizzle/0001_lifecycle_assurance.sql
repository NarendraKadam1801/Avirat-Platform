CREATE TABLE IF NOT EXISTS guardian_invites (owner TEXT NOT NULL,id TEXT NOT NULL,citizen_id TEXT NOT NULL,org_id TEXT NOT NULL,token_hash TEXT NOT NULL,expires_at INTEGER NOT NULL,status TEXT NOT NULL CHECK(status IN ('issued','activated','revoked')),email_mask TEXT NOT NULL,mobile_mask TEXT NOT NULL,created_at TEXT NOT NULL,activated_at TEXT,PRIMARY KEY(owner,id),UNIQUE(owner,token_hash),FOREIGN KEY(owner,citizen_id) REFERENCES citizens(owner,id));
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS guardian_one_active ON guardian_invites(owner,citizen_id) WHERE status='issued';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS record_proofs (owner TEXT NOT NULL,record_id TEXT NOT NULL,digest TEXT NOT NULL,algorithm TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(owner,record_id),FOREIGN KEY(owner,record_id) REFERENCES records(owner,id));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS service_requests (owner TEXT NOT NULL,id TEXT NOT NULL,citizen_id TEXT NOT NULL,org_id TEXT NOT NULL,program TEXT NOT NULL,policy_version TEXT NOT NULL,precheck TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','approved','declined','withdrawn')),decision_reason TEXT,created_at TEXT NOT NULL,decided_at TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,citizen_id) REFERENCES citizens(owner,id),FOREIGN KEY(owner,org_id) REFERENCES organizations(owner,id));
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS one_pending_service ON service_requests(owner,citizen_id,program) WHERE status='pending';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS service_org ON service_requests(owner,org_id,status);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS lookup_limits (owner TEXT NOT NULL,org_id TEXT NOT NULL,window_start INTEGER NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(owner,org_id));
