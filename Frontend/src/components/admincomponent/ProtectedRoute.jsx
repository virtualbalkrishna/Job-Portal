 
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useSelector((store) => store.auth);
  const role = user?.role?.toLowerCase();

  if (loading) {
    return null;
  }

  if (!user || role !== "recruiter") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
