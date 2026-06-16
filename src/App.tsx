Replace the import line.
＜/dyad-write>

Also ensure that AddItem.tsx file has correct default export; It already does.

Thus final answer: Provide the corrected App.tsx file.
</think><dyad-write path="src/App.tsx" description="Fix TypeScript import error for AddItem by using default import">
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { MainLayout } from "./components/layout/main-layout";
import { Dashboard } from "./pages/Dashboard";
import { Inventory } from "./pages/Inventory";
import AddItem from "./pages/AddItem"; // <-- corrected import (default import)
import { ItemDetail } from "./pages/ItemDetail";
import { Analytics } from "./pages/Analytics";
import { Settings } from "./pages/Settings";
import { AIAssistant } from "./pages/AIAssistant";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="add" element={<AddItem />} />
              <Route path="add/:id" element={<AddItem />} />
              <Route path="item/:id" element={<ItemDetail />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;