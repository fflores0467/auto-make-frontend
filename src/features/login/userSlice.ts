// src/features/login/userSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../constants/types';

// An id below 0 means nobody is signed in, or we don't know who yet
export const loggedOutUser: User = { id: -1, username: '', email: null, is_admin: false, pushover: null, device: null };

// Create the slice
const userSlice = createSlice({
    name: 'user',
    initialState: loggedOutUser,
    reducers: {
        setUserState: (state, action: PayloadAction<User>) => {
            return action.payload;
        },
    },
});

// Export the action to dispatch from components
export const { setUserState } = userSlice.actions;

// Export the reducer to add to the store
export default userSlice.reducer;
