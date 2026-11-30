
-- Seed: Job Attempts

INSERT INTO job_attempts (
    id,
    job_id,
    attempt_number,
    status,
    started_at,
    completed_at,
    duration_ms,
    error_message,
    created_at
)
VALUES
(
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '11111111-1111-4111-8111-111111111111',
    1,
    'completed',
    NOW() - INTERVAL '1 hour 59 minutes',
    NOW() - INTERVAL '1 hour 58 minutes',
    45000,
    NULL,
    NOW() - INTERVAL '1 hour 59 minutes'
),
(
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    '33333333-3333-4333-8333-333333333333',
    1,
    'processing',
    NOW() - INTERVAL '2 minutes',
    NULL,
    NULL,
    NULL,
    NOW() - INTERVAL '2 minutes'
),
(
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    '44444444-4444-4444-8444-444444444444',
    1,
    'failed',
    NOW() - INTERVAL '23 hours 30 minutes',
    NOW() - INTERVAL '23 hours 29 minutes',
    30000,
    'Temporary image processing error.',
    NOW() - INTERVAL '23 hours 30 minutes'
),
(
    'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    '44444444-4444-4444-8444-444444444444',
    2,
    'failed',
    NOW() - INTERVAL '23 hours 20 minutes',
    NOW() - INTERVAL '23 hours 19 minutes',
    32000,
    'Image transformation failed.',
    NOW() - INTERVAL '23 hours 20 minutes'
),
(
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    '44444444-4444-4444-8444-444444444444',
    3,
    'failed',
    NOW() - INTERVAL '23 hours 10 minutes',
    NOW() - INTERVAL '23 hours 9 minutes',
    28000,
    'Maximum retry attempts reached.',
    NOW() - INTERVAL '23 hours 10 minutes'
)
ON CONFLICT (id) DO NOTHING;
