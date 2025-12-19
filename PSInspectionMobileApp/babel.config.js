module.exports = {
  presets: ['module:@react-native/babel-preset'],
  assumptions: {
    setPublicClassFields: true,
    privateFieldsAsSymbols: true,
  },
  plugins: [
    ['@babel/plugin-proposal-decorators', { legacy: true }],
    'react-native-reanimated/plugin', // MUST be last
  ],
}
