import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "sonner";
import {Provider} from "react-redux";
import store from "./redux/store.js";
import { persistStore } from 'redux-persist';
import { PersistGate } from 'redux-persist/integration/react';

let persistor = null;
try {
  persistor = persistStore(store);
} catch (e) {
  // If persistence can't initialize (storage blocked/unavailable),
  // still render the app instead of a blank screen.
  persistor = null;
}

const Root = (
  <StrictMode>
    <Provider store={store}>
      {persistor ? (
        <PersistGate loading={null} persistor={persistor}>
          <App />
          <Toaster />
        </PersistGate>
      ) : (
        <>
          <App />
          <Toaster />
        </>
      )}
    </Provider>
  </StrictMode>
);

createRoot(document.getElementById('root')).render(Root)
