-- '/' is the whole site. Article keys are Hugo's canonical relative URLs.
CREATE TABLE totals (
    path TEXT PRIMARY KEY,
    views INTEGER NOT NULL DEFAULT 0,
    readers INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;

CREATE TABLE readers (
    path TEXT NOT NULL REFERENCES totals(path),
    digest TEXT NOT NULL,
    PRIMARY KEY (path, digest)
) WITHOUT ROWID;

CREATE TRIGGER count_new_reader AFTER INSERT ON readers
BEGIN
    UPDATE totals SET readers = readers + 1 WHERE path = NEW.path;
END;

-- Only the Worker sees the Auth0 subject. Public data uses a blog-local id.
CREATE TABLE members (
    id INTEGER PRIMARY KEY,
    subject TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 32),
    restricted INTEGER NOT NULL DEFAULT 0 CHECK (restricted IN (0, 1))
);

CREATE TABLE links (
    subject TEXT PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES members(id),
    provider TEXT NOT NULL CHECK (provider IN ('google-oauth2', 'github')),
    UNIQUE (member_id, provider)
);

CREATE TABLE likes (
    post TEXT NOT NULL,
    member_id INTEGER NOT NULL REFERENCES members(id),
    PRIMARY KEY (post, member_id)
) WITHOUT ROWID;

CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post TEXT NOT NULL,
    member_id INTEGER NOT NULL REFERENCES members(id),
    request_id TEXT NOT NULL,
    parent_id INTEGER REFERENCES comments(id) ON DELETE SET NULL,
    body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
    status TEXT NOT NULL CHECK (status IN ('published', 'pending', 'hidden')),
    created INTEGER NOT NULL DEFAULT (unixepoch()),
    UNIQUE (member_id, request_id)
);

CREATE INDEX comments_by_post ON comments (post, status, id DESC);
CREATE INDEX comments_by_status ON comments (status, id DESC);
CREATE INDEX comment_replies ON comments (parent_id);
