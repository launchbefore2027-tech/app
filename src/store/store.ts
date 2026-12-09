import { createStore } from 'easy-peasy';

import actions from './storeAction';
import thunks from './storeThunk';
import initialState from './storeState';

const storeData = {
    ...initialState,
    ...actions,
    ...thunks
};

const store = createStore(storeData, { name: 'Tanishra APP' });

export default store;