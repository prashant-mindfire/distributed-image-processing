
-- Up Migration

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE image_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    original_filename VARCHAR(255) NOT NULL,
    original_image_key VARCHAR(512) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending',

    operations JSONB NOT NULL DEFAULT '[]'::jsonb,

    width INTEGER,
    height INTEGER,

    max_attempts INTEGER NOT NULL DEFAULT 3,
    attempts_count INTEGER NOT NULL DEFAULT 0,

    error_message TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,

    CONSTRAINT chk_image_jobs_status
        CHECK (status IN ('pending', 'processing', 'completed', 'failed')),

    CONSTRAINT chk_image_jobs_attempts
        CHECK (
            max_attempts > 0
            AND attempts_count >= 0
            AND attempts_count <= max_attempts
        ),

    CONSTRAINT chk_image_jobs_dimensions
        CHECK (
            (width IS NULL OR width > 0)
            AND (height IS NULL OR height > 0)
        ),

    CONSTRAINT chk_image_jobs_operations
        CHECK (jsonb_typeof(operations) = 'array')
);

CREATE INDEX idx_image_jobs_status
    ON image_jobs(status);

CREATE INDEX idx_image_jobs_created_at
    ON image_jobs(created_at DESC);


-- Down Migration

DROP TABLE IF EXISTS image_jobs;
