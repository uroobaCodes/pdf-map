import { createBrowserRouter } from "react-router-dom";
import Intro from "@/pages/intro/Intro";
import Login from "@/pages/login/Login";
import MainLayout from "./layout/MainLayout";
import DashboardLayout from "./components/general/DashboardLayout";
import DashboardPage from "./pages/dashboard/Dashboard";
import ProtectedRoute from "./components/specific/ProtectedRoute";
import FormBuilderPage from "./pages/formbuilder/FormBuilder";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        path: "/",
        element: <Intro />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </ProtectedRoute>
        ),
      },
      {
        path: "/form-builder/:mappingId",
        element: <FormBuilderPage />,
      },
    ],
  },
]);
