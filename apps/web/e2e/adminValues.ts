// The account the browser tests sign in with. It only exists in the local database.
export const testAdmin = {
  email: 'e2e-admin@portfolio.test',
  password: ['only', 'for', 'browser', 'tests'].join('-'),
};

export const testAuth = {
  secret: ['browser', 'tests', 'signing', 'value', 'not', 'used', 'elsewhere'].join('-'),
  baseURL: 'http://localhost:3100',
};
