
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public website
import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import Browse from "./pages/Browse";
import SubmitEncounter from "./pages/SubmitEncounter";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import EncounterDetails from "./pages/EncounterDetails";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import MemberProfile from "./pages/MemberProfile";
import Members from "./pages/Members";

// Administrative portal
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminReviewQueue from "./admin/AdminReviewQueue";
import AdminMemberDetails from "./admin/AdminMemberDetails";
import AdminEncounterArchive from "./admin/AdminEncounterArchive";
import AdminEncounterMap from "./admin/AdminEncounterMap";
import AdminSettings from "./admin/AdminSettings";

function App() {
  return (
    <BrowserRouter basename="/anomaly-archive">
      <Routes>
        {/* PUBLIC WEBSITE */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/submit" element={<SubmitEncounter />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/encounter/:id"
            element={<EncounterDetails />}
          />
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/members/:id"
            element={<MemberProfile />}
          />
          <Route
            path="/notifications"
            element={<Notifications />}
          />
          <Route path="/members" element={<Members />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* DIRECTOR PORTAL */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />

          <Route
            path="reviews"
            element={<AdminReviewQueue />}
          />

          <Route
            path="members"
            element={<Members />}
          />

          <Route
            path="members/:id"
            element={<AdminMemberDetails />}
          />

          <Route
            path="archive"
            element={<AdminEncounterArchive />}
          />

          <Route path="map" element={<AdminEncounterMap />} />

          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
