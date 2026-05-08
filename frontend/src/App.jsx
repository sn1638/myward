import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/User/Landing";
import Register from "./pages/User/Register";
import Login from "./pages/User/Login";
import Dashboard from "./pages/User/Dashboard";
import NotFound from "./pages/User/NotFound";
import AdminDashboard from "./pages/Admin/Dashboard";
import AdminUsers from "./pages/Admin/Users";
import AdminAuthorities from "./pages/Admin/Authorities";
import AdminUserDetails from "./pages/Admin/UserDetails";
import AdminAuthorityDetails from "./pages/Admin/AuthorityDetails";
import AdminProblems from "./pages/Admin/Problems";
import AuthorityDashboard from "./pages/Authorities/Dashboard";
import AuthorityUsers from "./pages/Authorities/Users";
import AuthorityMembers from "./pages/Authorities/Members";
import AuthorityProblems from "./pages/Authorities/Problems";
import AuthorityProblemDetails from "./pages/Authorities/ProblemDetails";
import PageWrapper from "./components/PageWrapper";
import AdharAuthentication from "./pages/User/AdharAuthentication";
import { useQuery } from "@tanstack/react-query";
import api from "./utils/api";
import Loader from "./components/Loader";
import PostProblem from "./pages/User/PostProblem";
import ProblemDetails from "./pages/User/ProblemDetails";
import Profile from "./pages/User/Profile";
import VerificationStatus from "./pages/User/VerificationStatus";
import ProblemLists from "./pages/User/ProblemLists";
import CommunityProblems from "./pages/User/CommunityProblems";

function AnimatedRoutes() {
  const location = useLocation();
  const { isLoading, error, data } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      const response = await api.get("/auth/user");
      return response.data;
    },
    retry: false, // auth check
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
    cacheTime: 0,
  });

  const isAuthenticated = Boolean(data?.user);
  const isVerified = data?.user?.isVerified;
  const isOnBoarded = data?.user?.isOnBoarded;
  const role = data?.user?.role;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Authority */}
        <Route
          path="/authority/dashboard"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "authority" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AuthorityDashboard />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/authority/users"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "authority" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AuthorityUsers />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/authority/members"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "authority" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AuthorityMembers />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/authority/problems"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "authority" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AuthorityProblems />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/authority/problemDetails/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "authority" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AuthorityProblemDetails />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/"
          element={
            <PageWrapper>
              <Landing />
            </PageWrapper>
          }
        />
        <Route
          path="/register"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Register />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <Navigate to="/dashboard" />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="/login"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Login />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <Navigate to="/dashboard" />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="/dashboard"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <Dashboard />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="/adhar-authentication"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : isVerified ? (
                <Navigate to="/dashboard" />
              ) : isOnBoarded ? (
                <Navigate to="/verification-status" />
              ) : (
                <AdharAuthentication
                  userData={{
                    name: data?.user?.name || "",
                    email: data?.user?.email || "",
                    phone: data?.user?.phone || "",
                  }}
                />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/verification-status"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <VerificationStatus />
              ) : (
                <Navigate to="/dashboard" />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="/problem-details/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <ProblemDetails />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="user/post-problem"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <PostProblem />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="user/problems"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <ProblemLists />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="user/problem/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <ProblemDetails />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/user/community"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <CommunityProblems />
              )}
            </PageWrapper>
          }
        />

        <Route
          path="/profile"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : !isOnBoarded ? (
                <Navigate to="/adhar-authentication" />
              ) : !isVerified ? (
                <Navigate to="/verification-status" />
              ) : (
                <Profile />
              )}
            </PageWrapper>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminDashboard />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/users"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminUsers />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminUserDetails />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/authority"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminAuthorities />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/authority/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminAuthorityDetails />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/problems"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <AdminProblems />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="/admin/problem/:id"
          element={
            <PageWrapper>
              {!isAuthenticated ? (
                <Navigate to="/login" />
              ) : role !== "admin" ? (
                <Navigate to="/dashboard" />
              ) : (
                <ProblemDetails />
              )}
            </PageWrapper>
          }
        />
        <Route
          path="*"
          element={
            <PageWrapper>
              <NotFound />
            </PageWrapper>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </Router>
  );
}

export default App;
