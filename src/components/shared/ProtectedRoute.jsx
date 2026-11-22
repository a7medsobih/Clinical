// Opens the page only for the given roles.
// A visitor goes to the login page (and comes back here after login).
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth, homeOf } from "@/context/AuthContext";
import LoadingState from "./LoadingState";

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={homeOf[user.role]} replace />;
  }

  return <Outlet />;
}
