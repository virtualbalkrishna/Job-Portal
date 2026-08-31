import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

/**
 * getHomePathForUser
 *
 * A utility function that determines the correct home/dashboard path for a user based on their role.
 *
 * @param {object|null} user - The user object from Redux state, or null if not logged in.
 * @returns {string|null} - The path to redirect to, or null if the user is not logged in.
 *
 * Logic:
 * - If user is null (not logged in), return null (no redirect needed).
 * - If the user is a recruiter, redirect to their company management dashboard.
 * - All other roles (student) are redirected to the main home page.
 */
export const getHomePathForUser = (user) => {
  if (!user) return null;
  const role = user.role?.toLowerCase();
  if (role === "recruiter") return "/admin/companies";
  if (role === "admin") return "/admin/dashboard";
  return "/";
};

/**
 * GuestRoute Component
 *
 * What it does: A route guard that prevents already-logged-in users from accessing
 * guest-only pages such as /login and /register.
 *
 * Why it exists: If a logged-in user tries to navigate to the login page, it doesn't
 * make sense to show it. Instead, redirect them to their appropriate dashboard.
 *
 * Usage: Wrap login/register routes with <GuestRoute>...</GuestRoute>
 */
const GuestRoute = ({ children }) => {
  const { user } = useSelector((store) => store.auth);

  // Determine where to redirect the logged-in user based on their role
  const redirectTo = getHomePathForUser(user);

  // If the user is already logged in, redirect them away from the login/register page
  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  // User is NOT logged in — allow them to see the login/register page
  return children;
};

export default GuestRoute;
