export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'image-api',
        'image-worker',
        'stats-api',
        'services',
        'infra',
        'load-tests',
        'scripts',
        'docker',
        'deps',
        'repo',
        'config',
        'database'
      ],
    ],
    // Set to 'always' if you want to require a scope on every single commit,
    // or keep 'never' (default) to allow unscoped commits like `chore: init repo`
    'scope-empty': [1, 'never'],
  },
};
