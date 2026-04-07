import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import HealthCheck from "./pages/HealthCheck.tsx";
import MedicalReport from "./pages/MedicalReport.tsx";
import Emergency from "./pages/Emergency.tsx";
import VoiceAssistant from "./pages/VoiceAssistant.tsx";
import Nutrition from "./pages/Nutrition.tsx";
import Chat from "./pages/Chat.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/health-check" element={<HealthCheck />} />
          <Route path="/medical-report" element={<MedicalReport />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/voice" element={<VoiceAssistant />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
