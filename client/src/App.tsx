import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LibraryProvider } from "./contexts/LibraryContext";
import Library from "./pages/Library";
import Reader from "./pages/Reader";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Library} />
      <Route path={"/library"} component={Library} />
      <Route path={"/reader"} component={Reader} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <LibraryProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LibraryProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
