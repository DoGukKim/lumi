import React, { forwardRef } from 'react';

import { BottomCTA, type BottomCTAProps, type BottomCTARef } from './BottomCTA';

export const FixedBottomCTA = forwardRef<BottomCTARef, Omit<BottomCTAProps, 'fixed'>>(
  function FixedBottomCTA(props, ref) {
    return <BottomCTA {...props} fixed ref={ref} />;
  },
);
