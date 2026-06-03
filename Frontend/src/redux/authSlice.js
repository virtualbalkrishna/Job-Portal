import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        loading: false,
        user: null,
    },
    reducers: {
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
        logout: (state) => {
            state.user = null;
        }
    }
});

//Export the actions
export const { setLoading, setUser } = authSlice.actions;

// Export the reducers from the slice
export const authReducer = authSlice.reducer;

// Export the authSlic if needed
export const authSliceReducer = authSlice.reducer;// Add this line if you need to export this slice

export default authSlice.reducer;
