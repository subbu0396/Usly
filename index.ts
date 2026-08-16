import { registerRootComponent } from 'expo';

import App from './App';
import { setupBackgroundMessageHandler } from './src/firebase/messaging';

// Must run outside the React tree so it fires even when the app is killed.
setupBackgroundMessageHandler();

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
