import { createSlice } from "@reduxjs/toolkit";

const resumeSlice = createSlice({
  name: "resume",
  initialState: {
    loading: false,
    analyzing: false,
    error: null,
    analysisId: null,
    currentAnalysis: null,
    analyses: [],
    recommendedJobs: [],
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAnalyzing: (state, action) => {
      state.analyzing = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setAnalysisId: (state, action) => {
      state.analysisId = action.payload;
    },
    setCurrentAnalysis: (state, action) => {
      state.currentAnalysis = action.payload;
    },
    setAnalyses: (state, action) => {
      state.analyses = action.payload;
    },
    setRecommendedJobs: (state, action) => {
      state.recommendedJobs = action.payload;
    },
    clearAnalysis: (state) => {
      state.analysisId = null;
      state.currentAnalysis = null;
      state.error = null;
      state.recommendedJobs = [];
    },
  },
});

export const {
  setLoading,
  setAnalyzing,
  setError,
  setAnalysisId,
  setCurrentAnalysis,
  setAnalyses,
  setRecommendedJobs,
  clearAnalysis,
} = resumeSlice.actions;

export default resumeSlice.reducer;
