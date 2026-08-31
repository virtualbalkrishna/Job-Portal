 
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute Component
 *
 * What it does: A route guard that only renders its children if the user is
 * authenticated AND has the role of 'recruiter' or 'admin'.
 *
 * Why it exists: Prevents unauthorized access to admin/recruiter-only pages.
 * If someone tries to visit /admin/... without being logged in as a recruiter
 * or admin, they are silently redirected to the home page.
 *
 * Usage: Wrap any admin route with <ProtectedRoute>...</ProtectedRoute>
 */
const ProtectedRoute = ({ children }) => {
  // Read the current user and global loading state from Redux
  const { user, loading } = useSelector((store) => store.auth);

  // Normalize the role to lowercase for consistent comparison
  const role = user?.role?.toLowerCase();

  // While the auth state is initializing (e.g., verifying a cookie), render nothing
  if (loading) {
    return null;
  }

  // If user is not logged in, OR if the user's role is not 'recruiter' or 'admin',
  // redirect to the homepage. 'replace' prevents the protected route from appearing in browser history.
  if (!user || (role !== "recruiter" && role !== "admin")) {
    return <Navigate to="/" replace />;
  }

  // User is authenticated and authorized — render the protected page
  return <>{children}</>;
};

export default ProtectedRoute;
