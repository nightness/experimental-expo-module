// Reexport the native module. On web, it will be resolved to ExperimentalExpoModule.web.ts
// and on native platforms to ExperimentalExpoModule.ts
export { default } from './ExperimentalExpoModule';
export { default as ExperimentalExpoModuleView } from './ExperimentalExpoModuleView';
export * from  './ExperimentalExpoModule.types';
