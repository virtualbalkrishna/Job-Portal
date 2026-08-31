import { createSlice } from "@reduxjs/toolkit";

// createSlice automatically generates action creators and action types that correspond to the reducers and state
const companySlice = createSlice({
  name: "company", // The name of this slice of state
  initialState: {
    singleCompany: {}, // Stores the data of a specific company being viewed or edited
    companies: [], // Array storing the list of all registered companies fetched from the backend
    searchCompanyByText: "", // Stores the user's current search query for filtering companies
  },
  reducers: {
    // Action to set the details of a single selected company
    setSingleCompany: (state, action) => {
      state.singleCompany = action.payload;
    },
    // Action to update the entire list of companies
    setCompanies: (state, action) => {
      state.companies = action.payload;
    },
    // Action to update the search filter text
    setSearchCompanyByText: (state, action) => {
      state.searchCompanyByText = action.payload;
    },
  },
});

// Export the generated action creators for use in components
export const { setSingleCompany, setCompanies, setSearchCompanyByText } = companySlice.actions;

// Export the reducer to be included in the main Redux store (store.js)
export default companySlice.reducer;

export { companySlice };
