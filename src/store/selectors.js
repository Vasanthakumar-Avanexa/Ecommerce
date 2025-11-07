import { createSelector } from 'reselect';

const selectUser = (state) => state.user;

export const selectScanHistory = createSelector(
  [selectUser],
  (user) => user.scanHistory || []
);
