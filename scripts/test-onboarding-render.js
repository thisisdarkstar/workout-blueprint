// Mock environment
global.Platform = { OS: 'android' };

// Mock hooks
const React = require('react');
React.useState = (init) => [typeof init === 'function' ? init() : init, () => {}];
React.useMemo = (fn) => fn();
React.useRef = (init) => ({ current: init });
React.useEffect = () => {};
React.useCallback = (fn) => fn;

// Mock context
const AppContext = require('../src/context/AppContext');
// We need to provide a mock for useApp
const origUseApp = AppContext.useApp;
AppContext.useApp = () => ({
  completeOnboarding: async () => {},
});

// Mock react-native
const rn = require('react-native');

try {
  // Let's import OnboardingScreen
  const OnboardingScreen = require('../src/screens/OnboardingScreen').default;
  console.log('Successfully required OnboardingScreen');
  
  // Now let's call it!
  const res = OnboardingScreen();
  console.log('Successfully called OnboardingScreen()! Result type:', typeof res);
} catch (e) {
  console.error('CAUGHT ERROR IN ONBOARDING SCREEN:');
  console.error(e);
}
