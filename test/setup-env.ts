// Fixed values: the tests must never reach the development database.
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.DATABASE_URL =
  'postgres://random_legends:random_legends@127.0.0.1:5434/random_legends_test';
process.env.JWT_SECRET = 'e2e-only-secret-that-protects-nothing';
process.env.DATA_DRAGON_URL = 'http://127.0.0.1:9';
process.env.RIOT_API_KEY = '';
process.env.RIOT_API_URL = 'http://127.0.0.1:9/{host}';
process.env.RIOT_RATE_LIMIT = '1000';
process.env.AUTH_RATE_LIMIT = '1000';
