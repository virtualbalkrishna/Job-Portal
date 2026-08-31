import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

const LoginRequiredRoute = ({ children }) => {
  const { user } = useSelector((store) => store.auth);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default LoginRequiredRoute;
