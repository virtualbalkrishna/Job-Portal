import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export const getHomePathForUser = (user) => {
  if (!user) return null;
  const role = user.role?.toLowerCase();
  if (role === "recruiter") return "/admin/companies";
  return "/";
};

const GuestRoute = ({ children }) => {
  const { user } = useSelector((store) => store.auth);
  const redirectTo = getHomePathForUser(user);

  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default GuestRoute;
