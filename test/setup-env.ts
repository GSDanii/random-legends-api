// Fixed values: the tests must never reach the development database.
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.DATABASE_URL =
  'postgres://random_legends:random_legends@127.0.0.1:5434/random_legends_test';
process.env.JWT_SECRET = 'e2e-only-secret-that-protects-nothing';
// Nothing listens here: the tests never call Riot.
process.env.DATA_DRAGON_URL = 'http://127.0.0.1:9';
// No key, so no test can call Riot by accident; the ones that need it give a fake one.
process.env.RIOT_API_KEY = '';
process.env.RIOT_API_URL = 'http://127.0.0.1:9/{host}';
process.env.RIOT_RATE_LIMIT = '1000';
// High enough not to get in the way; the rate limit has its own test.
process.env.AUTH_RATE_LIMIT = '1000';
