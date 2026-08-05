import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Dashboard from "./pages/Dashboard";
import DependencyGraph from "./pages/DependencyGraph";
import Chat from "./pages/Chat";
import Summary from "./pages/Summary";
import Settings from "./pages/Setting";
import Metrics from "./pages/Metrics";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/graph" element={<DependencyGraph />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/summary" element={<Summary />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/metrics" element={<Metrics />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}