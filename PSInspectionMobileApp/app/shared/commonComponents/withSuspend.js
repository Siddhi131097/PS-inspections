import React, {Suspense} from 'react';

import LoadingScreen from './loadingScreen';

const withSuspend = Component => {
  return props => (
    <Suspense fallback={<LoadingScreen />}>
      <Component {...props} />
    </Suspense>
  );
};

export default withSuspend;
