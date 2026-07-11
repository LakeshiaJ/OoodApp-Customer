declare const require: (moduleName: string) => any;

type NavigationContainerRef = {
  isReady: () => boolean;
  navigate: (name: string, params?: object) => void;
};

const { createNavigationContainerRef } = require('@react-navigation/native') as {
  createNavigationContainerRef: () => NavigationContainerRef;
};

export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: object) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name as never, params as never);
  }
}