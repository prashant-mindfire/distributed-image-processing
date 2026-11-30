
-- Seed: Processed Images

INSERT INTO processed_images (
    id,
    job_id,
    output_image_key,
    format,
    width,
    height,
    file_size,
    created_at
)
VALUES
(
    'ffffffff-ffff-4fff-8fff-ffffffffffff',
    '11111111-1111-4111-8111-111111111111',
    'processed/11111111-1111-4111-8111-111111111111/result.jpg',
    'jpeg',
    1200,
    800,
    245760,
    NOW() - INTERVAL '1 hour 58 minutes'
)
ON CONFLICT (id) DO NOTHING;
