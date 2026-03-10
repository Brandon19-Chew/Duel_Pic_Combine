import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import Header from "@/components/layout/Header";
import HomePage from "@/pages/HomePage";
import CombinePage from "@/pages/CombinePage";
import HowItWorksPage from "@/pages/HowItWorksPage";

function App() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-base)" }}>
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/combine" element={<CombinePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
        </Routes>
      </main>
      <Toaster />
    </div>
  );
}

export default App;
