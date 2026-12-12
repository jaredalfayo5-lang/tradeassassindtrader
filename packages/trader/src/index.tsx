import React from 'react';

import { TCoreStores } from '@deriv/stores/types';

import { TWebSocket } from 'Types';

// Classic DTrader V1 is deliberately selected here. AppV2 remains available
// in the source tree, but this integration branch restores the historical
// chart + trade-ticket workspace requested for MrTradeAssassin.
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
