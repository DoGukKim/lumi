import { forwardRef } from 'react';

import { BottomCTA } from './BottomCTA';
import { type BottomCTAProps, type BottomCTARef } from './types';

export const FixedBottomCTA = forwardRef<BottomCTARef, Omit<BottomCTAProps, 'fixed'>>(
  function FixedBottomCTA(props, ref) {
    return <BottomCTA {...props} fixed ref={ref} />;
  },
);
