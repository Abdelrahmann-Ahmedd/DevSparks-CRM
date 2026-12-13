import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "./Features/Auth/LoginPage";
import { DashboardPage } from "./Features/Dashboard/DashboardPage";
import { LeadsPage } from "./Features/Leads/LeadsPage";
import { SourcesPage } from "./Features/Sources/SourcesPage";
import { AdminLayout } from "./Shared/Components/AdminLayout";
import { GuestRoute, ProtectedRoute } from "./Shared/Components/ProtectedRoute";
import { UnauthorizedPage } from "./Shared/Components/UnauthorizedPage";
import { StatusPage } from "./Features/Status/StatusPage";
import { InterestsPage } from "./Features/Interests/InterestsPage";
import { LostReasonsPage } from "./Features/LostReasons/LostReasonsPage";
import { SalespersonsPage } from "./Features/Salespersons/SalespersonsPage";
import { CallLogsPage } from "./Features/CallLogs/CallLogsPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/call-logs" element={<CallLogsPage />} />

            <Route element={<ProtectedRoute allowedRoles={["SalesManager"]} />}>
              <Route path="/sources" element={<SourcesPage />} />
              <Route path="/statuses" element={<StatusPage />} />
              <Route path="/interests" element={<InterestsPage />} />
              <Route path="/lost-reasons" element={<LostReasonsPage />} />
              <Route path="/users" element={<SalespersonsPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;