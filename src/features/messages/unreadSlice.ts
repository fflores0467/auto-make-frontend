import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// How many messages the signed-in person hasn't seen yet
const unreadSlice = createSlice({
    name: 'unread',
    initialState: 0,
    reducers: {
        setUnread: (_, action: PayloadAction<number>) => action.payload,
    },
});

export const { setUnread } = unreadSlice.actions;
export default unreadSlice.reducer;
