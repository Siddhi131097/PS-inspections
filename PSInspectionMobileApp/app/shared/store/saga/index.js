// import {takeLatest} from 'redux-saga/effects';
// import {getUser} from '../../../features/auth/userSlice';
// import {getUsersSaga} from '../../../features/auth/userSaga';
import { all } from 'redux-saga/effects';
import { watchNetworkReconnect } from './imagesUploadSaga';

export default function* rootSaga() {
  yield all([
    watchNetworkReconnect(),
  ]);
  // yield takeLatest(getUser().type, getUsersSaga);
}
