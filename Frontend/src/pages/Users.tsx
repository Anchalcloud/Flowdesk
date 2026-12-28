import { useEffect, useState } from "react";
import { getAllUsers } from "../services/usersService";
import type { User } from "../types/user";
import { changeUserRole } from "../services/usersService";
import { updateUserStatus } from "../services/usersService";
import { Users as UsersIcon, ShieldCheck, BriefcaseBusiness, Search , ChevronDown} from "lucide-react";


function Users() {

    const [users,  setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [actionMessage, setActionMessage] = useState("");
    const [actionType, setActionType] = useState<"success" | "error">("success");
    const [confirmRoleChange, setConfirmRoleChange] = useState<{
      userId: string;
      newRole: "ADMIN" | "EMPLOYEE";
    } | null>(null);

    const [confirmStatusChange, setConfirmStatusChange] = useState<{  userId: string;  isActive: boolean;} | null>(null);

    // Fetch request details
      useEffect(() => {
        const fetchUsers = async () => {
          try {
              const data = await getAllUsers();
              setUsers(data);

          } catch (error) {
            console.error("Failed to fetch request:", error);
            setError("Failed to load request details.");

          } finally {
            setLoading(false);
          }
        }
        fetchUsers();
      }, []);


        const handleRoleChange = async (
            userId: string,
            newRole: "ADMIN" | "EMPLOYEE"
        ) => {
            try {
                await changeUserRole(userId, newRole);

                setUsers((prevUsers) =>
                    prevUsers.map((user) =>
                      user.id === userId
                      ? { ...user, role: newRole }
                      : user
                    )
                );
                setActionType("success");
                setActionMessage("User role updated successfully.");

            } catch (error) {
                console.error("Failed to update role:", error);
                setError("Failed to update user role.");
                setActionType("error");
                setActionMessage(  error instanceof Error ? error.message : "Failed to update user role.");
            }
        };

        const handleStatusChange = async (
            userId: string,
            isActive: boolean
        ) => {
            try {
                await updateUserStatus(userId, isActive);
                setUsers((prevUsers) =>
                    prevUsers.map((user) =>
                      user.id === userId
                        ? { ...user, isActive }
                        : user
                    )
                );
                setActionType("success");
                setActionMessage("User account status updated successfully.");

            } catch (error) {
                console.error("Failed to update account status:", error);
                setError("Failed to update account status.");
                setActionType("error");
                setActionMessage( error instanceof Error ? error.message : "Failed to update account status.");
            }
        };
        
        // to filter the user 
        const filteredUsers = users.filter((user) => {
          const matchesSearch =
          user.name.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase());

          const matchesRole = roleFilter === "ALL" || user.role === roleFilter;

          const matchesStatus = statusFilter === "ALL" || (statusFilter === "ACTIVE" && user.isActive) ||
              (statusFilter === "INACTIVE" && !user.isActive);

          return matchesSearch && matchesRole && matchesStatus;
        });

        //confirm handle role change
        const handleConfirmRoleChange = async () => {
          if (!confirmRoleChange) return;

          await handleRoleChange(
            confirmRoleChange.userId,
            confirmRoleChange.newRole
          );
          setConfirmRoleChange(null);
        }; 

        //confirm the handle status change
        const handleConfirmStatusChange = async () => {
          if (!confirmStatusChange) return;

          await handleStatusChange(
            confirmStatusChange.userId,
            confirmStatusChange.isActive
          );

          setConfirmStatusChange(null);
        };

        return (
            <div className="space-y-6">
          
            {/* Page Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                      User Management
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                      Manage users, roles, and account access.
                    </p>
                  </div>

                  <div className="text-sm text-gray-500">
                      Total Users: <span className="font-semibold text-gray-800">{users.length}</span>
                  </div>
              </div>

              {/* for showing message */}
              {actionMessage && (
                  <div
                    className={`flex items-center justify-between px-4 py-3 rounded-lg border text-sm ${
                      actionType === "success"
                      ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                      : "bg-red-50 border-red-100 text-red-700"
                    }`}
                  >
                    <p>{actionMessage}</p>

                    <button
                      onClick={() => setActionMessage("")}
                      className="font-medium hover:opacity-70"
                    > ✕  </button>
                  </div>
              )}

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                {/* Total Users */}
                <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Total Users</p>
                        <h2 className="text-3xl font-bold text-gray-800 mt-3">
                        {users.length}
                      </h2>
                      <p className="text-xs text-gray-400 mt-2">
                        Registered accounts
                      </p>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                      <UsersIcon size={23} className="text-blue-600" />
                    </div>
                  </div>
                </div>

              {/* Administrators */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Administrators</p>
                      <h2 className="text-3xl font-bold text-indigo-600 mt-3">
                        {users.filter((user) => user.role === "ADMIN").length}
                      </h2>
                      <p className="text-xs text-gray-400 mt-2">
                        Users with admin access
                      </p>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                      <ShieldCheck size={23} className="text-indigo-600" />
                    </div>
                  </div>
              </div>

              {/* Employees */}
              <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Employees</p>
                        <h2 className="text-3xl font-bold text-emerald-600 mt-3">
                          {users.filter((user) => user.role === "EMPLOYEE").length}
                        </h2>
                        <p className="text-xs text-gray-400 mt-2">
                          Registered employees
                        </p>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <BriefcaseBusiness size={23} className="text-emerald-600" />
                    </div>
                </div>
              </div>
          </div>


            {/* Users Table Container */}
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm">
                  <div className="p-5 border-b border-gray-100">
                    
                    <h2 className="text-lg font-semibold text-gray-800">
                        All Users
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        View and manage registered FlowDesk users.
                    </p>
                  </div>

                  <div className="p-5 space-y-5">

                    {/* Search and Filters */}
                    <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4">
                      <div className="flex flex-col lg:flex-row gap-3">

                        {/* Search Input */}
                        <div className="flex-1 relative">
                            <Search
                              size={18}
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400"
                            />
                          
                            <input
                              type="text"
                              placeholder="Search by name or email..."
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              className="w-full bg-white border border-indigo-100 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 outline-none transition-all duration-200 hover:border-indigo-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        {/* Role Filter */}
                        <div className="relative lg:w-44">
                          <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="w-full appearance-none bg-white border border-indigo-100 rounded-xl px-4 py-3 pr-10 text-sm font-medium text-indigo-700 outline-none cursor-pointer transition-all hover:border-indigo-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                          >
                            <option value="ALL">All Roles</option>
                            <option value="ADMIN">Admin</option>
                            <option value="EMPLOYEE">Employee</option>
                          </select>
                          
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none">
                            <ChevronDown size={16} />
                          </span>
                        </div>

                        {/* Status Filter */}
                        <div className="relative lg:w-44">
                          <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full appearance-none bg-white border border-indigo-100 rounded-xl px-4 py-3 pr-10 text-sm font-medium text-indigo-700 outline-none cursor-pointer transition-all hover:border-indigo-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                          >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                          </select>
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none">
                            <ChevronDown size={16} />
                          </span>
                        </div>

                      </div>
                    </div>

                      {loading ? (
                          <p className="text-center text-gray-500 py-8">Loading users...</p>
                      ) : error ? (
                          <p className="text-center text-red-500 py-8">{error}</p>
                      ) : filteredUsers.length === 0 ? (
                          <p className="text-center text-gray-500 py-8">No users found.</p>
                      ) : (
                          <div className="overflow-x-auto">
                              <table className="w-full text-left">
                                <thead className="bg-indigo-50/70 border-b border-indigo-100">
                                  <tr>
                                    <th className="px-5 py-4 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                      User
                                    </th>
                                    <th className="px-5 py-4 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                      Role
                                    </th>
                                    <th className="px-5 py-4 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                      Status
                                    </th>
                                    <th className="px-5 py-4 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                      Joined
                                    </th>
                                    <th className="px-5 py-4 text-left text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                      Actions
                                    </th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {filteredUsers.map((user) => (
                                    <tr
                                      key={user.id}
                                      className="border-b border-gray-100 last:border-0 hover:bg-indigo-50/30 transition-colors duration-200"
                                    >
                                    
                                      <td className="px-5 py-5">
                                        <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-semibold shrink-0">
                                            {user.name.split(" ").map((part) => part[0])
                                            .slice(0, 2).join("").toUpperCase()}
                                          </div>

                                          <div className="min-w-0">
                                            <div className="font-semibold text-gray-800">
                                              {user.name}
                                            </div>
                                            <div className="text-sm text-gray-500 truncate">
                                              {user.email}
                                            </div>
                                          </div>
                                        </div>
                                      </td>

                                      <td className="px-4 py-4">
                                          <span
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                                              user.role === "ADMIN"
                                                ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                            }`}
                                          >
                                          <span className={`w-1.5 h-1.5 rounded-full ${
                                            user.role === "ADMIN" ? "bg-indigo-500" : "bg-emerald-500"
                                          }`} />
                                            {user.role === "ADMIN" ? "Admin" : "Employee"}
                                          </span>
                                      </td>

                                      <td className="px-4 py-4">
                                          <button
                                            onClick={() => setConfirmStatusChange({ userId: user.id,isActive: !user.isActive})}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:opacity-80 ${
                                                user.isActive
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                                : "bg-red-50 text-red-700 border-red-100"
                                            }`}
                                          >
                                            
                                            <span
                                              className={`w-1.5 h-1.5 rounded-full ${
                                                user.isActive ? "bg-emerald-500" : "bg-red-500"
                                              }`}
                                            />
                                            {user.isActive ? "Active" : "Inactive"}
                                          </button>
                                        </td>

                                      <td className="px-4 py-4 text-sm text-gray-600 font-medium">
                                        {new Date(user.createdAt).toLocaleDateString("en-IN", {
                                          day: "2-digit",  month: "short",  year: "numeric",
                                        })}
                                      </td>

                                      <td className="px-4 py-4 text-right">
                                        {user.canManageRoles ? (
                                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100">
                                            <ShieldCheck size={14} />
                                            Head Admin
                                          </span>
                                        ) : (
                                          <select
                                            value={user.role}
                                            onChange={(e) => 
                                              setConfirmRoleChange({ 
                                                userId: user.id,
                                                newRole: e.target.value as "ADMIN" | "EMPLOYEE",
                                              })}
                                            className="border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm text-gray-700 outline-none transition-all hover:border-indigo-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 cursor-pointer"
                                          >
                                            <option value="EMPLOYEE">Employee</option>
                                            <option value="ADMIN">Admin</option>
                                          </select>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                          </div>
                      )}
                  </div>
              </div>

              {confirmRoleChange && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white border border-indigo-100 rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-5">

                      {/* Header */}
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center">
                          <ShieldCheck className="w-5 h-5 text-indigo-600" />
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                            User Management
                          </p>
                          <h2 className="text-lg font-bold text-gray-800">
                            Confirm Role Change
                          </h2>
                        </div>
                      </div>

                        {/* Message */}
                        <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4">
                          <p className="text-sm text-gray-600 leading-6">
                            Are you sure you want to change this user's role to{" "}
                            <span className="inline-flex items-center px-2 py-1 ml-1 rounded-md bg-indigo-100 text-indigo-700 font-semibold text-xs">
                              {confirmRoleChange.newRole}
                            </span>
                            ?
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-1">
                          <button
                            onClick={() => setConfirmRoleChange(null)}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                          >
                            Cancel
                          </button>

                          <button
                            onClick={handleConfirmRoleChange}
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium shadow-sm hover:bg-indigo-700 hover:shadow-md transition-all duration-200"
                          >
                            Yes, Confirm
                          </button>
                        </div>
                    </div>
                  </div>
                )}

                {confirmStatusChange && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                      <div className="bg-white border border-indigo-100 rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-5">

                        {/* Header */}
                        <div className="flex items-center gap-3">
                          <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                              confirmStatusChange.isActive ? "bg-emerald-50" : "bg-rose-50"
                          }`}>
                              <ShieldCheck className={`w-5 h-5 ${
                                confirmStatusChange.isActive ? "text-emerald-600" : "text-rose-600"
                              }`} />
                          </div>

                          <div>

                            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                              User Management
                            </p>

                            <h2 className="text-lg font-bold text-gray-800">
                              Confirm Account Status
                            </h2>

                          </div>
                        </div>

                        {/* Message */}
                        <div className={`border rounded-xl p-4 ${
                          confirmStatusChange.isActive
                            ? "bg-emerald-50/60 border-emerald-100"
                            : "bg-rose-50/60 border-rose-100"
                          }`}>
                            <p className="text-sm text-gray-600 leading-6">
                              Are you sure you want to{" "}
                              <span className={`font-semibold ${
                                confirmStatusChange.isActive ? "text-emerald-700" : "text-rose-700"
                              }`}>
                                {confirmStatusChange.isActive ? "activate" : "deactivate"}
                              </span>{" "}
                              this account?
                            </p>
                        </div>

                        {/* Actions */}

                        <div className="flex justify-end gap-3 pt-1">
                          <button
                            onClick={() => setConfirmStatusChange(null)}
                            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                          >
                            Cancel
                          </button>

                          <button
                            onClick={handleConfirmStatusChange}
                            className={`px-5 py-2.5 rounded-xl text-white font-medium shadow-sm transition-all duration-200 ${
                              confirmStatusChange.isActive
                              ? "bg-emerald-600 hover:bg-emerald-700 hover:shadow-md"
                              : "bg-rose-600 hover:bg-rose-700 hover:shadow-md"
                            }`}
                          >
                            Yes, Confirm
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
            </div>
      );

    }

export default Users;