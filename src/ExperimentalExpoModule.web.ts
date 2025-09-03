import { registerWebModule, NativeModule } from 'expo';

import { ExperimentalExpoModuleEvents } from './ExperimentalExpoModule.types';

class ExperimentalExpoModule extends NativeModule<ExperimentalExpoModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
}

export default registerWebModule(ExperimentalExpoModule, 'ExperimentalExpoModule');
