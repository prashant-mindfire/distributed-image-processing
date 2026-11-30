
-- Up Migration

CREATE TABLE job_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    job_id UUID NOT NULL,

    attempt_number INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'processing',

    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    duration_ms INTEGER,

    error_message TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_job_attempts_image_job
        FOREIGN KEY (job_id)
        REFERENCES image_jobs(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_job_attempts_job_attempt
        UNIQUE (job_id, attempt_number),

    CONSTRAINT chk_job_attempts_status
        CHECK (status IN ('processing', 'completed', 'failed')),

    CONSTRAINT chk_job_attempts_number
        CHECK (attempt_number > 0),

    CONSTRAINT chk_job_attempts_duration
        CHECK (duration_ms IS NULL OR duration_ms >= 0)
);

CREATE INDEX idx_job_attempts_job_id
    ON job_attempts(job_id);

CREATE INDEX idx_job_attempts_created_at
    ON job_attempts(created_at DESC);


-- Down Migration

DROP TABLE IF EXISTS job_attempts;
