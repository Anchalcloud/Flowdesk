import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {  getDepartments,  createDepartment } from "../services/departmentService";
import { getRequests, getRequestById, assignDepartment } from "../services/requestsService";
import type { Department } from "../types/department";
import type { Request } from "../types/request";

function Departments() {

    const { token, role } = useAuth();
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Request assignment workspace
    const [searchTerm, setSearchTerm] = useState("");
    const [searchResults, setSearchResults] = useState<Request[]>([]);
    const [searching, setSearching] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
    const [assignmentReason, setAssignmentReason] = useState("");
    const [assigning, setAssigning] = useState(false);
    const [loadingRequestDetails, setLoadingRequestDetails] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        const fetchDepartments = async () => {
            
          if (!token) return;

          try {
              setLoading(true);
              setError("");

              const data = await getDepartments(token);
              setDepartments(data);
          } catch (err) {
              setError(
                  err instanceof Error ? err.message : "Something went wrong"
            );

          } finally {
              setLoading(false);
          }
        };

      fetchDepartments();
    }, [token]);


    //create deparmtnt button
    const handleCreateDepartment = async ( e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!token) return;

        if (!name.trim()) {
          setError("Department name is required");
          return;
        }

        try {
            setSubmitting(true);
            setError("");

            await createDepartment( {
                name: name.trim(),
                description: description.trim() || undefined,
              },
                token
            );

            const updatedDepartments = await getDepartments(token);
            setDepartments(updatedDepartments);

            setName("");
            setDescription("");
            setShowCreateForm(false);

        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to create department"
              );
        } finally {
                setSubmitting(false);
        }
    };

    //to search the requests
    const handleSearchRequests = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        setSelectedRequest(null);
        setSelectedDepartmentId("");
        setAssignmentReason("");
        setSuccessMessage("");
          

        if (!searchTerm.trim()) {
            setSearchResults([]);
            return;
        }

        try {
            setSearchResults([]);
            setSearching(true);
            setError("");

            const data = await getRequests(1, 10, searchTerm.trim());
            setSearchResults(data.data);

        } catch (err) {
            setError( err instanceof Error ? err.message : "Failed to search requests" );
        } finally {
            setSearching(false);
        }
    };
    
    //to handle open requests
    const handleOpenRequest = async (requestId: string) => {
        try {
            setSelectedRequest(null);
            setSelectedDepartmentId("");
            setAssignmentReason("");
            setSuccessMessage("");
            setLoadingRequestDetails(true);
            setError("");

            const data = await getRequestById(requestId);
            
            setSelectedRequest(data);
            setSelectedDepartmentId(data.departmentId || "");
        } catch (err) {
            setError(  err instanceof Error ? err.message : "Failed to fetch request details" );
            console.log("Request details error:", err);
        } finally {
            setLoadingRequestDetails(false);
        }
    };

    const assignedDepartment = selectedRequest
    ? departments.find(
        (dept) => dept.id === selectedRequest.departmentId
      )
    : undefined;

    //assign button
    const handleAssignDepartment = async () => {
    if (!selectedRequest || !selectedDepartmentId) return;

    try {
        setAssigning(true);
        setError("");
        setSuccessMessage("");

        await assignDepartment(
            selectedRequest.id,
            selectedDepartmentId,
            assignmentReason.trim() || undefined
        );

        setSelectedRequest({
            ...selectedRequest,
            departmentId: selectedDepartmentId,
        });

        setAssignmentReason("");
        setSuccessMessage("Department assigned successfully!");

    } catch (err) {
        setError(
            err instanceof Error
                ? err.message
                : "Failed to assign department"
        );
    } finally {
        setAssigning(false);
    }
};

    return (
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-slate-800 mb-6">
              Departments
            </h1>

             {role === "ADMIN" && (
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    + Create Department
                  </button>
              )}
          </div>

          {showCreateForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                  <div className="bg-white w-full max-w-md rounded-xl shadow-xl p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-slate-800">
                          Create Department
                        </h2>

                        <button
                            onClick={() => setShowCreateForm(false)}
                            className="text-slate-400 hover:text-slate-600"
                        >
                            ✕
                        </button>
                    </div>
                        
                      {/* Form fields will go here */}
                        <form onSubmit={handleCreateDepartment} className="space-y-4">
                            <div>
                                <label
                                    className="block text-sm font-medium text-slate-700 mb-1">
                                    Department Name *
                                </label>

                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    type="text"
                                    placeholder="e.g. IT Support"
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div>
                                  <label className="block text-sm font-medium text-slate-700 mb-1">
                                      Description
                                  </label>

                                  <textarea
                                      value={description}
                                      onChange={(e) => setDescription(e.target.value)}
                                      rows={3}
                                      placeholder="Enter department description"
                                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                  />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateForm(false)}
                                    className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {submitting ? "Creating..." : "Create Department"}
                                </button>
                              </div>
                        </form>
                  </div>
              </div>
          )}
          

            {loading && <p>Loading departments...</p>}

            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && departments.length === 0 && (
              <p className="text-slate-500">No departments found.</p>
            )}

            {!loading && !error && departments.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>

                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                                Department
                            </th>

                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                                Description
                            </th>

                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                                Status
                            </th>

                            <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                                Created At
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                            {departments.map((department) => (
                                <tr key={department.id} className="border-b border-slate-100">
                                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                                      {department.name}
                                  </td>

                                  <td className="px-6 py-4 text-sm text-slate-500">
                                      {department.description || "No description"}
                                  </td>

                                  <td className="px-6 py-4">
                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                                      department.isActive
                                        ? "bg-green-100 text-green-700"
                                          : "bg-red-100 text-red-700"
                                      }`}
                                    >
                                        {department.isActive ? "Active" : "Inactive"}
                                    </span>
                                  </td>

                                  <td className="px-6 py-4 text-sm text-slate-500">
                                      {new Date(department.createdAt).toLocaleDateString("en-IN", {
                                          day: "2-digit",
                                          month: "short",
                                          year: "numeric",
                                      })}
                                  </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
              )}

            {/* //to find the requests for assign department */}
              {role === "ADMIN" && (
                <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-slate-800">
                            Request Assignment Workspace
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                          Search requests, review their details, and assign them to the appropriate department.
                        </p>
                    </div>

                    <form onSubmit={handleSearchRequests} className="flex gap-3">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by request title or keyword..."
                            className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />

                        <button
                            type="submit"
                            disabled={searching}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                        >
                            {searching ? "Searching..." : "Search"}
                        </button>
                    </form>

                    {loadingRequestDetails && (
                        <div className="mt-5 p-4 rounded-lg border border-indigo-100 bg-indigo-50/50">
                            <p className="text-sm text-indigo-600 font-medium">
                                Loading request details...
                            </p>
                        </div>
                    )}

                    {searchResults.length > 0 && (
                        <div className="mt-5 space-y-3">
                            {searchResults.map((request) => (
                                <button
                                    key={request.id}
                                    type="button"
                                    onClick={() => handleOpenRequest(request.id)}
                                    className="w-full text-left border border-slate-200 rounded-lg p-4 hover:border-indigo-400 hover:bg-indigo-50/30 transition"
                                >
                                    <div className="flex justify-between items-center gap-3">
                                        <h3 className="text-sm font-semibold text-slate-800">
                                            {request.title}
                                           </h3>

                                        <span className="text-xs text-slate-500">
                                            {request.status}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                      {request.description}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}

                    
                { selectedRequest && (
                    <div className="mt-6 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                    {/* Request details header */}
                        <div className="p-5 border-b border-slate-100">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                                       Request Details
                                    </p>

                                    <h3 className="text-lg font-semibold text-slate-800 mt-1">
                                        {selectedRequest.title}
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-2">
                                        {selectedRequest.description}
                                    </p>
                                </div>

                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                                    {selectedRequest.status}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-3 mt-4">
                                <span className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium">
                                    Priority: {selectedRequest.priority}
                                </span>
                                <span className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium">
                                    Current Department: {assignedDepartment?.name || "Not assigned"}
                                </span>
                            </div>
                        </div>

                    {/* Assignment form */}
                        <div className="p-5 bg-slate-50/70">
                            <h4 className="text-sm font-semibold text-slate-800">
                                Department Assignment
                            </h4>
                            
                            <p className="text-xs text-slate-500 mt-1 mb-5">
                                Select a department to assign or reassign this request.
                            </p>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Select Department
                                    </label>

                                    <select
                                        value={selectedDepartmentId}
                                        onChange={(e) => setSelectedDepartmentId(e.target.value)}
                                        className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="">Choose a department</option>

                                        {departments
                                            .filter((dept) => dept.isActive)
                                            .map((dept) => (
                                            <option key={dept.id} value={dept.id}>
                                               {dept.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Assignment Reason
                                    </label>

                                    <textarea
                                        value={assignmentReason}
                                        onChange={(e) => setAssignmentReason(e.target.value)}
                                        rows={3}
                                        placeholder="Explain why this department is suitable..."
                                       className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                    />
                                </div>

                                {successMessage && (
                                    <div className="flex items-center gap-2 p-3 rounded-lg border border-emerald-200 bg-emerald-50">
                                        <span className="text-emerald-600">✓</span>
                                        <p className="text-sm font-medium text-emerald-700">
                                            {successMessage}
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleAssignDepartment}
                                        disabled={
                                            assigning ||
                                            !selectedDepartmentId ||
                                            selectedDepartmentId === selectedRequest.departmentId
                                        }
                                        className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {assigning
                                        ? "Saving..."
                                        : selectedRequest.departmentId
                                            ? selectedDepartmentId === selectedRequest.departmentId
                                               ? "Department Assigned"
                                               : "Reassign Department"
                                               : "Assign Department"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                    {!searching && searchTerm && searchResults.length === 0 && (
                        <p className="text-sm text-slate-500 mt-5">
                            No matching requests found.
                        </p>
                    )}
                </div>
            )}
        </div>
    )

}

export default Departments;