-- OpportunityBridge D1 schema (safe additive initial migration)
CREATE TABLE IF NOT EXISTS sources (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, source_type TEXT NOT NULL, base_url TEXT NOT NULL,
 feed_url TEXT, enabled INTEGER NOT NULL DEFAULT 1, trust_level TEXT NOT NULL DEFAULT 'official',
 last_checked_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, category TEXT
);
CREATE TABLE IF NOT EXISTS opportunities (
 id TEXT PRIMARY KEY, source_id TEXT NOT NULL, external_id TEXT NOT NULL, title TEXT NOT NULL,
 organisation TEXT, category TEXT NOT NULL, summary TEXT, country TEXT, location TEXT,
 eligibility TEXT, published_at TEXT, deadline TEXT, source_url TEXT NOT NULL,
 verification_status TEXT NOT NULL DEFAULT 'source-linked', status TEXT NOT NULL DEFAULT 'open',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(source_id, external_id), FOREIGN KEY(source_id) REFERENCES sources(id)
);
CREATE INDEX IF NOT EXISTS idx_opportunities_category_status ON opportunities(category,status);
CREATE INDEX IF NOT EXISTS idx_opportunities_deadline ON opportunities(deadline);
CREATE INDEX IF NOT EXISTS idx_opportunities_published ON opportunities(published_at);
CREATE TABLE IF NOT EXISTS enquiries (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT, message TEXT NOT NULL,
 consent INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'new',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS user_profiles (
 user_id TEXT PRIMARY KEY, display_name TEXT, country TEXT, interests TEXT,
 email_alerts INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS saved_opportunities (
 user_id TEXT NOT NULL, opportunity_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,opportunity_id), FOREIGN KEY(opportunity_id) REFERENCES opportunities(id)
);
CREATE TABLE IF NOT EXISTS alert_subscriptions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL, email TEXT NOT NULL, categories TEXT NOT NULL,
 country TEXT, consent_at TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sync_runs (
 id TEXT PRIMARY KEY, source_id TEXT, started_at TEXT NOT NULL, finished_at TEXT,
 fetched_count INTEGER DEFAULT 0, inserted_count INTEGER DEFAULT 0, expired_count INTEGER DEFAULT 0,
 status TEXT NOT NULL, message TEXT
);
INSERT OR IGNORE INTO sources(id,name,source_type,base_url,feed_url,trust_level,category) VALUES
('remotive','Remotive Remote Jobs API','api','https://remotive.com/remote-jobs','https://remotive.com/api/remote-jobs?limit=100','aggregator','job'),
('un-careers','United Nations Careers','portal','https://careers.un.org/','', 'official','job'),
('afdb-careers','African Development Bank Careers','portal','https://www.afdb.org/en/about-us/careers','', 'official','job'),
('au-careers','African Union Careers','portal','https://jobs.au.int/','', 'official','job'),
('worldbank-careers','World Bank Careers','portal','https://www.worldbank.org/en/about/careers','', 'official','job'),
('grants-gov','Grants.gov','portal','https://www.grants.gov/','', 'official','grant'),
('eu-funding','EU Funding & Tenders','portal','https://ec.europa.eu/info/funding-tenders/opportunities/portal/','', 'official','tender,contract,grant'),
('erasmus','Erasmus+','portal','https://erasmus-plus.ec.europa.eu/','', 'official','scholarship,grant'),
('daad','DAAD Scholarships','portal','https://www.daad.de/en/','', 'official','scholarship'),
('chevening','Chevening Scholarships','portal','https://www.chevening.org/','', 'official','scholarship'),
('commonwealth','Commonwealth Scholarships','portal','https://cscuk.fcdo.gov.uk/','', 'official','scholarship'),
('reliefweb','ReliefWeb Jobs','portal','https://reliefweb.int/jobs','', 'official','job');
