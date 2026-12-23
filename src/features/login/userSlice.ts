// src/features/setup/jobSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getApiKey } from '../../auth';

// Structure for User state
type UserState = {
    id: number;
    username: string;
    devices: string[];
};

// The API has one shared key and no user accounts, so whoever holds the key acts as user 1
export const loggedInUser: UserState = { id: 1, username: 'N/A', devices: [] };
export const loggedOutUser: UserState = { id: -1, username: 'N/A', devices: [] };

// Create the slice
const userSlice = createSlice({
    name: 'user',
    initialState: getApiKey() ? loggedInUser : loggedOutUser,
    reducers: {
        // Reducer to update a specific field in the user state
        setUserState: (state, action: PayloadAction<UserState>) => {
            return action.payload;
        },
    },
});

// Export the action to dispatch from components
export const { setUserState } = userSlice.actions;

// Export the reducer to add to the store
export default userSlice.reducer;
