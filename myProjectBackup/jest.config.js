module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['./tests/setup.js'],
  testPathIgnorePatterns: ['/node_modules/'],
  coveragePathIgnorePatterns: ['/node_modules/', '/tests/'],
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(yargs|express)/)'
  ],
  moduleNameMapper: {
    '^yargs$': require.resolve('yargs'),
    '^yargs/helpers$': require.resolve('yargs/helpers')
  },
  forceExit: true,
  detectOpenHandles: true
};