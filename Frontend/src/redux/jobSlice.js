import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    allJobs: [],
    allAdminJobs: [], // This will hold
    singleJob: null, // This will hold the job details when a user clicks on a job
    searchJobByText: "",
    allAppliedJobs: [], // This will hold
    searchedQuery: "",
    filters: {
        location: "",
        industry: "",
        experience: "",
        salaryRange: "",
    },
};

const jobSlice = createSlice({
    name: "jobs",
    initialState,
    reducers: {
        setAllJobs(state, action) {
            state.allJobs = action.payload; // Update state with fetched jobs
        },
        setSingleJob(state, action) {
            state.singleJob = action.payload; // Update state with fetched job details
        },
        setAllAdminJobs(state, action) {
            state.allAdminJobs = action.payload; // Update state with fetched admin jobs
        },
        setSearchJobByText(state, action) {
            state.searchJobByText = action.payload;
        },
        setAllAppliedJobs(state, action) {
            state.allAppliedJobs = action.payload;
        },
        setSearchedQuery(state, action) {
            state.searchedQuery = action.payload;
        },
        setJobFilters(state, action) {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearJobFilters(state) {
            state.filters = {
                location: "",
                industry: "",
                experience: "",
                salaryRange: "",
            };
        },
    },
});

export const {
    setAllJobs,
    setSingleJob,
    setAllAdminJobs,
    setSearchJobByText,
    setAllAppliedJobs,
    setSearchedQuery,
    setJobFilters,
    clearJobFilters,
} = jobSlice.actions;
export default jobSlice.reducer;