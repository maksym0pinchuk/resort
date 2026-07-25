import { createBrowserRouter, RouterProvider, redirect, Outlet } from "react-router";
import { CssBaseline, ThemeProvider } from "@mui/material";

import IdentityProvider from "./providers/IdentityProvider";
import AccessProvider from "./providers/AccessProvider";
import AuthProvider from "./providers/AuthProvider";
import { RepositoryProvider } from "./providers/RepositoryProvider";
import MainLayout from "./layouts/MainLayout";
import SignInContainer from "./containers/SignInContainer";
import EventScheduleContainer from "./containers/EventScheduleContainer";
import AccountContainer        from "./containers/AccountContainer";
import CatalogContainer from "./containers/CatalogContainer";
import WorkspaceResolver from "./containers/WorkspaceResolver";
import Page403 from "./pages/Page403";
import Page404 from "./pages/Page404";
import { theme } from "./theme";

function AppShell() {
  return (
      <AccessProvider>
        <IdentityProvider>
          <RepositoryProvider>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <AuthProvider>
                <Outlet />
              </AuthProvider>
            </ThemeProvider>
          </RepositoryProvider>
        </IdentityProvider>
      </AccessProvider>
  );
}

export default function Router() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <AppShell />,
      errorElement: (
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Page404 />
        </ThemeProvider>
      ),
      children: [
        { index: true, loader: () => redirect("/schedule") },

        { path: "auth/signin", element: <SignInContainer /> },

        { path: "403", element: <Page403 /> },

        { path: "profile", element: <MainLayout />, children: [{ index: true, element: <AccountContainer /> }] },

        {
          path: "catalog",
          element: <MainLayout />,
          children: [
            { index: true, element: <CatalogContainer /> },
          ],
        },

        {
          path: "schedule",
          element: <MainLayout />,
          children: [
            { index: true, element: <EventScheduleContainer /> },
          ],
        },

        {
          path: "workspace",
          element: <MainLayout />,
          children: [
            {
              path: ":context/:entity/:id",
              element: <WorkspaceResolver />,
            },
          ],
        },

        { path: "*", element: <Page404 /> },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}
