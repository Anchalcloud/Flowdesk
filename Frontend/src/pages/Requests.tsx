import { Plus, Search,  ClipboardList, CircleDot,  Clock3,  CheckCircle2, X} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEffect} from "react";
import { getRequests , createRequest } from "../services/requestsService";
import { PieChart, LabelList, Pie, Cell, ResponsiveContainer, BarChart,  Bar, XAxis,  YAxis,  CartesianGrid,  Tooltip} from "recharts";



function Requests() {

    const navigate = useNavigate();
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [sortOrder, setSortOrder] = useState("newest");
    const pageSize = 10;
    const [requests, setRequests] = useState<any[]>([]);
    const [fetchError, setFetchError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [retryCount, setRetryCount] = useState(0);


    useEffect(() => {

        let errorTimeout: ReturnType<typeof setTimeout> | undefined; 
        const fetchRequests = async () => {
          setIsLoading(true);
          setFetchError("");

          try {

            const result = await getRequests(currentPage, pageSize, searchTerm,
                statusFilter,  priorityFilter,  sortOrder);

            setRequests(result.data);
            setTotalPages(result.meta.totalPages);
            setTotalRecords(result.meta.totalRecords);

          } catch (error) {
            console.error("Failed to fetch requests:", error);
            
            const message =  error instanceof Error
                ? error.message
                  : "Failed to fetch requests. Please try again.";

            setFetchError(message);
            errorTimeout = setTimeout(() => {  setFetchError("");  }, 5000);

          } finally {
            setIsLoading(false);
          }
        };

      fetchRequests();

      return () => {
        if (errorTimeout) {
          clearTimeout(errorTimeout);
        }
      };
    },

      [currentPage,
        searchTerm,
        statusFilter,
        priorityFilter,
        sortOrder,
        retryCount
    ]);

    useEffect(() => {
      const handleOnline = () => {
        setRetryCount((prev) => prev + 1);
      };

      window.addEventListener("online", handleOnline);

      return () => {
        window.removeEventListener("online", handleOnline);
      };
    }, []);

    const requestStats = [
      {
        title: "Total Requests",
        value: requests.length,
        icon: "total",
        color: "text-indigo-600",
        bg: "bg-indigo-50",
      },

      {
        title: "Open",
        value: requests.filter((request) => request.status === "OPEN").length,
        icon: "open",
        color: "text-blue-600",
        bg: "bg-blue-50",
      },

      {
        title: "In Progress",
        value: requests.filter((request) => request.status === "IN_PROGRESS").length,
        icon: "progress",
        color: "text-amber-600",
        bg: "bg-amber-50",
      },

      {
        title: "Resolved",
        value: requests.filter((request) => request.status === "RESOLVED").length,
        icon: "resolved",
        color: "text-emerald-600",
        bg: "bg-emerald-50",
      },
    ]; 

    const statusChartData = [
  {
    name: "Open",
    value: requests.filter((request) => request.status === "OPEN").length,
    color: "#6366f1",
  },
  {
    name: "In Progress",
    value: requests.filter((request) => request.status === "IN_PROGRESS").length,
    color: "#f59e0b",
  },
  {
    name: "Resolved",
    value: requests.filter((request) => request.status === "RESOLVED").length,
    color: "#10b981",
  },
];

const priorityChartData = [
  {
    name: "Low",
    value: requests.filter((request) => request.priority === "LOW").length,
    color: "#10b981",
  },
  {
    name: "Medium",
    value: requests.filter((request) => request.priority === "MEDIUM").length,
    color: "#6366f1",
  },
  {
    name: "High",
    value: requests.filter((request) => request.priority === "HIGH").length,
    color: "#f43f5e",
  },
];

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [requestTitle, setRequestTitle] = useState("");
    const [requestDescription, setRequestDescription] = useState("");
    const [requestPriority, setRequestPriority] = useState("LOW");
    const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);


    const handleCreateRequest = async () => {

        if (!idempotencyKey) {
          throw new Error("Missing idempotency key");
        }

        if (!requestTitle.trim() || !requestDescription.trim()) {
          alert("Please fill in all required fields.");
          return;
        }

        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
          
          const newRequest = await createRequest({
            title: requestTitle.trim(),
            description: requestDescription.trim(),
            priority: requestPriority as "LOW" | "MEDIUM" | "HIGH",
          },
            idempotencyKey,
          );

          setRequests((prevRequests) => [newRequest, ...prevRequests]);
          setRequestTitle("");
          setRequestDescription("");
          setRequestPriority("LOW");
          setIsModalOpen(false);
          setIdempotencyKey(null);

          alert("Request created successfully!");
        } catch (error) {
            console.error("Failed to create request:", error);
            alert(
              error instanceof Error
                ? error.message
                  : "Failed to create request."
            );
        } finally {
          setIsSubmitting(false);
        }
    };

    return (
      <div className="space-y-8">
        {/* Page Heading */}
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold text-gray-900"> Requests </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage and track your workplace requests.
                </p>
            </div>

            {/* to show error message */}
            {fetchError && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-red-300 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
                <div className="flex items-center gap-2">
                  <span>{fetchError}</span>
                </div>

                <button
                  onClick={() => setRetryCount((prev) => prev + 1)}
                  disabled={isLoading}
                  className="ml-4 shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                   {isLoading ? "Retrying..." : "Retry"}
                </button>
              </div>
            )}

            <button 
               onClick={() => { if (!idempotencyKey) {
                                  setIdempotencyKey(crypto.randomUUID());
                                }
                               setIsModalOpen(true);}}
               className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
               >
                  <Plus size={18} />  
                  Create Request
            </button>
        </div>
  
        {/* Request Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {requestStats.map((stat) => {
                const Icon =
                    stat.icon === "total"
                        ? ClipboardList
                        : stat.icon === "open"
                            ? CircleDot
                                : stat.icon === "progress"
                                    ? Clock3
                                    : CheckCircle2;

              return (
                <div
                    key={stat.title}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            {stat.title}
                        </p>

                        <div className={`rounded-xl p-3 ${stat.bg}`}>
                            <Icon size={20} className={stat.color} />
                        </div>
                    </div>

                    <h2 className="mt-4 text-3xl font-bold text-gray-900">
                        {stat.value}
                    </h2>
                </div>
              );
            })}
        </div>

        {/* Request Analytics */}
<div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

  {/* Request Status Donut Chart */}
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Request Status
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Overview of your request statuses
      </p>
    </div>

    <div className="relative h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={statusChartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={68}
            outerRadius={108}
            style={{  filter: "drop-shadow(0px 8px 5px rgba(79, 70, 229, 0.22))",}}
            paddingAngle={5}
            stroke="none"
            isAnimationActive={true}
            animationDuration={1200}
            label={({ value }) =>
  `${Math.round(
    (value / requests.length) * 100
  )}%`
}
            labelLine={false}
          >
            {statusChartData.map((entry) => (
              <Cell key={entry.name}  fill={entry.color}
  style={{
    transition: "filter 250ms ease",
    cursor: "pointer",
  }} />
            ))}
          </Pie>

          <Tooltip
  content={({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;

    const item = payload[0].payload;
    const percentage = requests.length
      ? Math.round((item.value / requests.length) * 100)
      : 0;

    return (
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
        <p className="font-semibold text-gray-900">{item.name}</p>
        <p className="text-sm text-gray-600">
          Requests: {item.value}
        </p>
        <p className="text-sm font-medium text-indigo-600">
          {percentage}% of total
        </p>
      </div>
    );
  }}
/>
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
  <span className="text-3xl font-bold text-gray-900">
    {requests.length}
  </span>
  <span className="mt-1 text-xs font-medium text-gray-500">
    Total Requests
  </span>
</div>
    </div>

    <div className="mt-3 flex flex-wrap justify-center gap-5">
      {statusChartData.map((item) => (
        <div key={item.name} className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-sm text-gray-600">
            {item.name} ({item.value})
          </span>
        </div>
      ))}
    </div>
  </div>

  {/* Priority Breakdown Bar Chart */}
  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900">
        Priority Breakdown
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Requests grouped by priority level
      </p>
    </div>

    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={priorityChartData}
          margin={{ top: 15, right: 15, left: -20, bottom: 5 }}
        >

          <defs>
              <linearGradient id="priorityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e5e7eb"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6b7280", fontSize: 13 }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#6b7280", fontSize: 12 }}
          />
          <Tooltip cursor={{ fill: "#f3f4f6" }} />

          <Bar
            dataKey="value"
  radius={[8, 8, 0, 0]}
  barSize={55}
  isAnimationActive={true}
  animationBegin={300}
  animationDuration={1800}
  animationEasing="ease-out"
  activeBar={{
  fill: "#818cf8",
  stroke: "#4338ca",
  strokeWidth: 2,
}}
          >
            <LabelList
  dataKey="value"
  position="top"
  fill="#374151"
  fontSize={14}
  fontWeight={600}

/>
            {priorityChartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>

</div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        
        {/* Search */}
        
        <div className="relative flex-1">
           <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
               type="text"
               placeholder="Search requests..."
               value={searchTerm}
               onChange={(e) => 
               {
                setSearchTerm(e.target.value)
                setCurrentPage(1); }}
               className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
       </div>

        {/* Status Filter */}
        <select 
            value={statusFilter}
            onChange={(e) => { 
              setCurrentPage(1); 
              setStatusFilter(e.target.value)}}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-indigo-400">
                <option value="ALL">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
        </select>

        {/* Priority Filter */}
        <select 
            value={priorityFilter}
            onChange={(e) => {
              setCurrentPage(1);
              setPriorityFilter(e.target.value)}}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-indigo-400">
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
        </select>

        {/* for sorting feature */}
        <select
            value={sortOrder}
            onChange={(e) =>{
              setCurrentPage(1);
              setSortOrder(e.target.value)}}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-500"
        >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
        </select>
      </div>


       {/* Requests Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Table Header */}
        <div className="border-b border-gray-200 px-6 py-5">
          <h2 className="text-lg font-semibold text-gray-900">
            All Requests
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View and manage workplace requests.
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Request
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Priority
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Created
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {requests.length === 0 ? (
                    <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-sm text-gray-500"
                        >
                            No requests found. Try adjusting your search or filters.
                        </td>
                    </tr>
              ) : (
                requests.map((request) => (
                    <tr
                      key={request.id}
                      onClick={() =>  navigate(`/requests/${request.id}`)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                   
                       <td className="px-6 py-4">
                            <p className="font-medium text-gray-900"> 
                              {request.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                {request.id}
                            </p>
                        </td>

                        <td className="px-6 py-4">
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                    request.priority === "HIGH"
                                        ? "bg-rose-100 text-rose-700"
                                        : request.priority === "MEDIUM"
                                          ? "bg-indigo-100 text-indigo-700"
                                          : "bg-emerald-100 text-emerald-700"
                                }`}>
                                {request.priority}
                            </span>
                        </td>

                        <td className="px-6 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                request.status === "OPEN"
                                  ? "bg-amber-100 text-amber-700"
                                  : request.status === "IN_PROGRESS"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}>
                                      {request.status.replace("_", " ")}
                            </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-500">
                            {request.createdAt}
                        </td>
                     </tr>
                ))
              )}
            </tbody>
              
          </table>
        </div>
      </div>

      {/* Pagination */}
<div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

    <p className="text-sm text-gray-500">
        Showing{" "}
        {requests.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}
        {" "}to{" "}
        {Math.min(
            (currentPage - 1) * pageSize + requests.length,
            requests.length
        )}
        {" "}of {requests.length} requests
    </p>

    <div className="flex items-center gap-2">

        <button
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 1}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
            Previous
        </button>

        <span className="px-3 text-sm font-medium text-gray-700">
            Page {currentPage} of {totalPages}
        </span>

        <button
            onClick={() => {
              console.log("Next clicked")
              setCurrentPage((prev) => prev + 1)}}
            disabled={currentPage >= totalPages}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
            Next
        </button>

    </div>
</div>

        {/* Create Request Modal */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

                    {/* Modal Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Create Request
                            </h2>
                            
                            <p className="mt-1 text-sm text-gray-500">
                                Submit a new workplace request.
                            </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIsModalOpen(false)}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                        >
                          <X size={20} />
                        </button>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Request Title
                            </label>
                            
                            <input
                                value={requestTitle}
                                onChange={(e) => setRequestTitle(e.target.value)}
                                type="text"
                                placeholder="Enter request title"
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Description
                            </label>

                            <textarea
                                value={requestDescription}
                                onChange={(e) => setRequestDescription(e.target.value)}
                                rows={4}
                                placeholder="Describe your request..."
                                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Priority
                            </label>

                            <select 
                              value={requestPriority}
                              onChange={(e) => setRequestPriority(e.target.value)}
                              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500">
                               <option value="LOW">Low</option>
                               <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>

                    {/* Modal Actions */}
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                           type="button"
                           onClick={() => setIsModalOpen(false)}
                           className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                          Cancel
                        </button>

                        <button
                          onClick={handleCreateRequest}
                          disabled={isSubmitting}
                          type="button"
                          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? "Creating..." : "Create Request"}
                        </button>
                    </div>
                </div>
            </div>
        )}

    
      </div>
    );
}

export default Requests;