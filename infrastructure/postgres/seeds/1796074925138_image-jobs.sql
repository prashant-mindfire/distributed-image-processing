
-- Seed: Image Jobs

INSERT INTO image_jobs (
    id,
    original_filename,
    original_image_key,
    status,
    operations,
    width,
    height,
    max_attempts,
    attempts_count,
    error_message,
    created_at,
    updated_at,
    started_at,
    completed_at
)
VALUES
(
    '11111111-1111-4111-8111-111111111111',
    'landscape.jpg',
    'originals/landscape.jpg',
    'completed',
    '[
        {"type": "resize", "width": 1200, "height": 800},
        {"type": "grayscale"}
    ]'::jsonb,
    4000,
    3000,
    3,
    1,
    NULL,
    NOW() - INTERVAL '2 hours',
    NOW() - INTERVAL '1 hour 58 minutes',
    NOW() - INTERVAL '1 hour 59 minutes',
    NOW() - INTERVAL '1 hour 58 minutes'
),
(
    '22222222-2222-4222-8222-222222222222',
    'profile.png',
    'originals/profile.png',
    'pending',
    '[
        {"type": "resize", "width": 500, "height": 500},
        {"type": "blur", "sigma": 2}
    ]'::jsonb,
    2000,
    2000,
    3,
    0,
    NULL,
    NOW() - INTERVAL '10 minutes',
    NOW() - INTERVAL '10 minutes',
    NULL,
    NULL
),
(
    '33333333-3333-4333-8333-333333333333',
    'product.webp',
    'originals/product.webp',
    'processing',
    '[
        {"type": "resize", "width": 1000, "height": 1000},
        {"type": "brightness", "value": 1.2}
    ]'::jsonb,
    4000,
    4000,
    3,
    1,
    NULL,
    NOW() - INTERVAL '5 minutes',
    NOW() - INTERVAL '2 minutes',
    NOW() - INTERVAL '2 minutes',
    NULL
),
(
    '44444444-4444-4444-8444-444444444444',
    'old-photo.jpeg',
    'originals/old-photo.jpeg',
    'failed',
    '[
        {"type": "resize", "width": 800, "height": 600},
        {"type": "grayscale"}
    ]'::jsonb,
    3000,
    2000,
    3,
    3,
    'Image processing failed after maximum retry attempts.',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '23 hours',
    NOW() - INTERVAL '23 hours 10 minutes',
    NULL
)
ON CONFLICT (id) DO NOTHING;
