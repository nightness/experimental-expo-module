// Reexport the native module. On web, it will be resolved to ExpoClerkNative.web.ts
// and on native platforms to ExpoClerkNative.ts
export { default } from './ExpoClerkNative';
export * from './ExpoClerkNative.types';
