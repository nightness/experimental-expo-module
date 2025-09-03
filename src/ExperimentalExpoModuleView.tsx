import { requireNativeView } from 'expo';
import * as React from 'react';

import { ExperimentalExpoModuleViewProps } from './ExperimentalExpoModule.types';

const NativeView: React.ComponentType<ExperimentalExpoModuleViewProps> =
  requireNativeView('ExperimentalExpoModule');

export default function ExperimentalExpoModuleView(props: ExperimentalExpoModuleViewProps) {
  return <NativeView {...props} />;
}
