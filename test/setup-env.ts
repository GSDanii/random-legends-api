// Fixed values: the tests must never reach the development database.
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.DATABASE_URL =
  'postgres://random_legends:random_legends@127.0.0.1:5434/random_legends_test';
process.env.JWT_SECRET = 'e2e-only-secret-that-protects-nothing';
// High enough not to get in the way; the rate limit has its own test.
process.env.AUTH_RATE_LIMIT = '1000';
