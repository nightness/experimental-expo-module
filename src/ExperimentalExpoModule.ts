import { NativeModule, requireNativeModule } from 'expo';

import { ExperimentalExpoModuleEvents } from './ExperimentalExpoModule.types';

declare class ExperimentalExpoModule extends NativeModule<ExperimentalExpoModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ExperimentalExpoModule>('ExperimentalExpoModule');
