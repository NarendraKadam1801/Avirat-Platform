CREATE TABLE IF NOT EXISTS demo_state (owner TEXT PRIMARY KEY, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS citizens (owner TEXT NOT NULL,id TEXT NOT NULL,name TEXT NOT NULL,dob TEXT NOT NULL,place TEXT NOT NULL,guardian TEXT,guardian_email TEXT,guardian_phone TEXT,birth_reference TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(owner,id),UNIQUE(owner,birth_reference));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS organizations (owner TEXT NOT NULL,id TEXT NOT NULL,name TEXT NOT NULL,type TEXT NOT NULL,email TEXT,phone TEXT,registration TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','suspended')),created_at TEXT NOT NULL,PRIMARY KEY(owner,id),UNIQUE(owner,registration));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS accounts (owner TEXT NOT NULL,login TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('citizen','organization','admin')),ref TEXT NOT NULL,salt TEXT,password_hash TEXT,must_change INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL,PRIMARY KEY(owner,login));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS sessions (owner TEXT NOT NULL,token_hash TEXT NOT NULL,role TEXT NOT NULL,ref TEXT NOT NULL,expires_at INTEGER NOT NULL,PRIMARY KEY(owner,token_hash));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS records (owner TEXT NOT NULL,id TEXT NOT NULL,citizen_id TEXT NOT NULL,org_id TEXT NOT NULL,domain TEXT NOT NULL,category TEXT NOT NULL,payload TEXT NOT NULL,occurred_at TEXT NOT NULL,created_at TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('verified','superseded','revoked')),version INTEGER NOT NULL,previous_id TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,citizen_id) REFERENCES citizens(owner,id),FOREIGN KEY(owner,org_id) REFERENCES organizations(owner,id));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS records_subject ON records(owner,citizen_id,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS audit (owner TEXT NOT NULL,id TEXT NOT NULL,subject TEXT,actor TEXT NOT NULL,action TEXT NOT NULL,domain TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(owner,id));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS audit_subject ON audit(owner,subject,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS corrections (owner TEXT NOT NULL,id TEXT NOT NULL,citizen_id TEXT NOT NULL,record_id TEXT,org_id TEXT,reason TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','resolved','declined')),resolution TEXT,created_at TEXT NOT NULL,PRIMARY KEY(owner,id));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS login_attempts (owner TEXT NOT NULL,login TEXT NOT NULL,count INTEGER NOT NULL,window_start INTEGER NOT NULL,PRIMARY KEY(owner,login));
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS single_successor ON records(owner,previous_id) WHERE previous_id IS NOT NULL;
