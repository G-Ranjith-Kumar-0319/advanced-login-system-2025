import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query-devtools";
import { Provider } from "react-redux";
import { HelmetProvider } from "react-helmet-async";
import { ErrorBoundary } from "react-error-boundary";
import { Toaster } from "react-hot-toast";

import App from "./App";
import { store } from "./store";
import { ErrorFallback } from "./components/ErrorFallback";
import { BootstrapThemeProvider } from "./theme/BootstrapThemeProvider";
import "./styles/bootstrap-theme.css";
import "./styles/index.css";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
    mutations: {
      retry: 1,
    },
  },
});

// Error boundary fallback component
const ErrorFallbackComponent = ({ error, resetErrorBoundary }: any) => (
  <ErrorFallback error={error} resetErrorBoundary={resetErrorBoundary} />
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary
      FallbackComponent={ErrorFallbackComponent}
      onError={(error, errorInfo) => {
        console.error("Error caught by boundary:", error, errorInfo);
        // You can send error to logging service here
      }}
    >
      <Provider store={store}>
        <BootstrapThemeProvider>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <HelmetProvider>
                <App />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: "#363636",
                      color: "#fff",
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: "#4ade80",
                        secondary: "#fff",
                      },
                    },
                    error: {
                      duration: 5000,
                      iconTheme: {
                        primary: "#ef4444",
                        secondary: "#fff",
                      },
                    },
                  }}
                />
                <ReactQueryDevtools initialIsOpen={false} />
              </HelmetProvider>
            </BrowserRouter>
          </QueryClientProvider>
        </BootstrapThemeProvider>
      </Provider>
    </ErrorBoundary>
  </React.StrictMode>
);
