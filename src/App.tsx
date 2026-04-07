import { HashRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { Dashboard } from "./pages/Dashboard";
import { Events } from "./pages/Events";
import { EventDetail } from "./pages/EventDetail";
import { Expenses } from "./pages/Expenses";
import { Mentor } from "./pages/ai/Mentor";
import { ContentStudio } from "./pages/ai/Content";
import { Invites } from "./pages/ai/Invites";
import { Promotion } from "./pages/ai/Promotion";
import { Register } from "./pages/Register";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/register/:id" element={<Register />} />
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="events/:id/expenses" element={<Expenses />} />
          <Route path="ai/mentor" element={<Mentor />} />
          <Route path="ai/content" element={<ContentStudio />} />
          <Route path="ai/invites" element={<Invites />} />
          <Route path="ai/promotion" element={<Promotion />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
