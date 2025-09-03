import * as React from 'react';

import { ExperimentalExpoModuleViewProps } from './ExperimentalExpoModule.types';

export default function ExperimentalExpoModuleView(props: ExperimentalExpoModuleViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
