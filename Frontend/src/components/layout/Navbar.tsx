
import { Search, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useNotifications } from "../../context/NotificationContext";

function Navbar() {

  const { token,  user, logout } = useAuth();
  
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { unreadCount } = useNotifications();

  const initials = user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-8">
      {/* Search */}
      <div className="relative w-80">
        <Search
          size={19}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          placeholder="Search anything..."
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Right Section */}

        {token ? (

          <div className="flex items-center gap-6">

            {/* Notifications */}
              <button 
                  onClick={async () => {
                        navigate("/notifications", { replace: true });
                  }}

                  className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600">
                  <Bell size={21} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
              </button>

            {/* Divider */}
            <div className="h-8 w-px bg-gray-200" />

            {/* Profile */}

              {/* Profile Dropdown */}

                <div className="relative">

                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="flex items-center gap-3 rounded-lg p-1 transition hover:bg-gray-50"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                           {initials}
                        </div>

                        <div className="text-left">
                            <p className="text-sm font-semibold text-gray-800"> {user?.name || "User"} </p>
                            <p className="text-xs text-gray-500"> {user?.role === "ADMIN" ? "Admin" : "Employee"} </p>
                        </div>

                       <ChevronDown size={16} className="text-gray-400" />
                    </button>

                    {isProfileOpen && (
                        <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-gray-100 bg-white p-2 shadow-lg">
                            <button
                                onClick={async () => {
                                  await logout();
                                  setIsProfileOpen(false);
                                  navigate("/login", { replace: true });
                                }}

                                className="w-full rounded-lg px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              Logout
                            </button>
                        </div>
                    )}

                </div>
            </div>
    
        ) : (
            <button onClick={() => navigate("/login")}
                    className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Sign In
            </button>
        )}
      
    </header>
  );
}

export default Navbar;
