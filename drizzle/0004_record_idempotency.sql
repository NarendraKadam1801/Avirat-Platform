-- Authoritative retry/deduplication keys, written in the same transaction as a new record.
CREATE TABLE IF NOT EXISTS record_requests (
 owner TEXT NOT NULL, org_id TEXT NOT NULL, request_key TEXT NOT NULL, record_id TEXT NOT NULL,
 created_at TEXT NOT NULL, PRIMARY KEY(owner,org_id,request_key),
 FOREIGN KEY(owner,record_id) REFERENCES records(owner,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS record_requests_record ON record_requests(owner,record_id);
