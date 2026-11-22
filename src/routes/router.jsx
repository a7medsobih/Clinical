// All the pages of the website. ProtectedRoute lets only the given roles open a page.
import { createBrowserRouter } from "react-router-dom";

import AppLayout from "@/components/layout/AppLayout";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import RouteError from "./RouteError";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Search from "@/pages/Search";
import DoctorProfile from "@/pages/DoctorProfile";
import MyAppointments from "@/pages/MyAppointments";
import MyRecords from "@/pages/MyRecords";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/NotFound";

import Dashboard from "@/pages/doctor/Dashboard";
import Clinic from "@/pages/doctor/Clinic";
import Schedule from "@/pages/doctor/Schedule";
import Diagnosis from "@/pages/doctor/Diagnosis";
import Reports from "@/pages/doctor/Reports";

import Stats from "@/pages/admin/Stats";
import Doctors from "@/pages/admin/Doctors";
import AddDoctor from "@/pages/admin/AddDoctor";
import Patients from "@/pages/admin/Patients";
import Specialties from "@/pages/admin/Specialties";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      // Everyone (visitors too)
      { path: "/", element: <Home /> },
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      { path: "/search", element: <Search /> },
      { path: "/doctors/:id", element: <DoctorProfile /> },

      // Any logged-in user
      {
        element: <ProtectedRoute roles={["patient", "doctor", "admin"]} />,
        children: [{ path: "/profile", element: <Profile /> }],
      },

      // Patient
      {
        element: <ProtectedRoute roles={["patient"]} />,
        children: [
          { path: "/my-appointments", element: <MyAppointments /> },
          { path: "/my-records", element: <MyRecords /> },
        ],
      },

      // Doctor
      {
        element: <ProtectedRoute roles={["doctor"]} />,
        children: [
          { path: "/doctor", element: <Dashboard /> },
          { path: "/doctor/clinic", element: <Clinic /> },
          { path: "/doctor/schedule", element: <Schedule /> },
          { path: "/doctor/diagnosis/:appointmentId", element: <Diagnosis /> },
          { path: "/doctor/reports", element: <Reports /> },
        ],
      },

      // Admin
      {
        element: <ProtectedRoute roles={["admin"]} />,
        children: [
          { path: "/admin", element: <Stats /> },
          { path: "/admin/doctors", element: <Doctors /> },
          { path: "/admin/doctors/new", element: <AddDoctor /> },
          { path: "/admin/doctors/:id/edit", element: <AddDoctor /> },
          { path: "/admin/patients", element: <Patients /> },
          { path: "/admin/specialties", element: <Specialties /> },
        ],
      },

      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
