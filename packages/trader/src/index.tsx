import React from 'react';

import type { TCoreStores } from '@deriv/stores/types';

import type { TWebSocket } from 'Types';

// Use Deriv's historical V1 trading workspace (classic chart + trade ticket).
// AppV2 remains in the repository and can be restored by reverting this entry.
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
