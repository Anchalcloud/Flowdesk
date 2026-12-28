import { Navigate, Outlet } from "react-router-dom";
import { useAuth , type UserRole  } from "../context/AuthContext";

function RoleProtectedRoute({ allowedRole }: { allowedRole: UserRole }) {

    const { role } = useAuth();

    if (role !== allowedRole) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;

}

export default RoleProtectedRoute;