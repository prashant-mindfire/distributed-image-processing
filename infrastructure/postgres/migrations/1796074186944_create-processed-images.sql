
-- Up Migration

CREATE TABLE processed_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    job_id UUID NOT NULL,

    output_image_key VARCHAR(512) NOT NULL,

    format VARCHAR(20) NOT NULL,

    width INTEGER NOT NULL,
    height INTEGER NOT NULL,

    file_size BIGINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_processed_images_image_job
        FOREIGN KEY (job_id)
        REFERENCES image_jobs(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_processed_images_job
        UNIQUE (job_id),

    CONSTRAINT chk_processed_images_dimensions
        CHECK (width > 0 AND height > 0),

    CONSTRAINT chk_processed_images_file_size
        CHECK (file_size > 0),

    CONSTRAINT chk_processed_images_format
        CHECK (format IN ('jpeg', 'jpg', 'png', 'webp', 'avif', 'tiff'))
);

CREATE INDEX idx_processed_images_job_id
    ON processed_images(job_id);


-- Down Migration

DROP TABLE IF EXISTS processed_images;
