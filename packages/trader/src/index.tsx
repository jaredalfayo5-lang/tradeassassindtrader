import React from 'react';

import type { TCoreStores } from '@deriv/stores/types';

import type { TWebSocket } from 'Types';

// Activate the restored Deriv V1 trading workspace. The modern AppV2 source
// remains intact and can be reselected by reverting this entry-point change.
const ClassicDTrader = React.lazy(
    () => import(/* webpackChunkName: "classic-dtrader-v1" */ './App/index')
);

type AppProps = {
    passthrough: {
        root_store: TCoreStores;
        WS: TWebSocket;
    };
};

const App = ({ passthrough }: AppProps) => (
    <React.Suspense fallback={null}>
        <ClassicDTrader passthrough={passthrough} />
    </React.Suspense>
);

export default App;
