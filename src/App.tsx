import { Component, Suspense, lazy, type ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { SetupProvider } from "@/hooks/useSetup";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index.tsx";
import Login from "./pages/Login.tsx";
import NotFound from "./pages/NotFound.tsx";

const Admin = lazy(() => import("./pages/Admin.tsx"));
const Install = lazy(() => import("./pages/Install.tsx"));

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="mb-4 font-semibold">Algo quebrou ao carregar o app.</p>
          <button className="rounded-2xl bg-primary px-5 py-3 font-bold text-primary-foreground" onClick={() => location.reload()}>
            Recarregar
          </button>
        </div>
      </main>
    );
  }
}

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <SetupProvider>
            <Suspense fallback={<div className="grid min-h-dvh place-items-center font-semibold">Carregando…</div>}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/install" element={<Install />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Index />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <Admin />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </SetupProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
