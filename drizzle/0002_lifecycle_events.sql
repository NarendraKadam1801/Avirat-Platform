CREATE TABLE IF NOT EXISTS initial_names (
 owner TEXT NOT NULL, citizen_id TEXT NOT NULL, name TEXT NOT NULL, named_at TEXT NOT NULL, first_name TEXT NOT NULL, surname TEXT NOT NULL,
 PRIMARY KEY(owner,citizen_id), FOREIGN KEY(owner,citizen_id) REFERENCES citizens(owner,id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS nominee_intents (
 owner TEXT NOT NULL, id TEXT NOT NULL, citizen_id TEXT NOT NULL, beneficiary_id TEXT NOT NULL,
 asset_ref TEXT NOT NULL, share_percent TEXT NOT NULL, created_at TEXT NOT NULL,
 PRIMARY KEY(owner,id), FOREIGN KEY(owner,citizen_id) REFERENCES citizens(owner,id),
 FOREIGN KEY(owner,beneficiary_id) REFERENCES citizens(owner,id), UNIQUE(owner,citizen_id,asset_ref,beneficiary_id)
);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS nominee_share_guard BEFORE INSERT ON nominee_intents
WHEN (SELECT COALESCE(SUM(CAST(ROUND(CAST(share_percent AS REAL)*100) AS INTEGER)),0) FROM nominee_intents WHERE owner=NEW.owner AND citizen_id=NEW.citizen_id AND asset_ref=NEW.asset_ref) + CAST(ROUND(CAST(NEW.share_percent AS REAL)*100) AS INTEGER)>10000
BEGIN SELECT RAISE(ABORT,'nominee shares exceed 100%'); END;
