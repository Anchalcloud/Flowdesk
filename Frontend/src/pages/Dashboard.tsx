
import {  ClipboardList,  Clock,  CheckCircle2,  AlertCircle,} from "lucide-react";
import {  ResponsiveContainer,  LineChart, Line,  XAxis,  YAxis,  CartesianGrid,  Tooltip} from "recharts";
import { useEffect, useState } from "react";
import { type Request} from "../types/request.ts"
import { getDashboardSummary , getDashboardActivity, getRequests } from "../services/requestsService";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";


type ActivityRange = "7d" | "30d" | "3m";

interface ActivityPoint {
  date: string;
  created: number;
  resolved: number;
}

interface ActivityResponse {
  range: ActivityRange;
  data: ActivityPoint[];
}

function Dashboard() {

    const { token } = useAuth(); 

    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activityRange, setActivityRange] = useState<ActivityRange>("7d");
    const [activity, setActivity] = useState<ActivityPoint[]>([]);
    const [activityLoading, setActivityLoading] = useState(true);
    const [recentRequests, setRecentRequests] = useState<Request[]>([]);
    const [recentLoading, setRecentLoading] = useState(true);
    const navigate = useNavigate();

    // to fetch dashboard summary
    useEffect(() => {

      if (!token) { 
        setLoading(false);
        return;
      }

      const fetchDashboardSummary = async () => {
        try {
            const result = await getDashboardSummary();
            setSummary(result);
            console.log("Dashboard summary:", result);
        } catch (error) {
          console.error("Failed to fetch dashboard summary:", error);
        } finally {
            setLoading(false);
        }
      };
        fetchDashboardSummary();
    }, [token]);

      const stats = [
        {
          title: "Total Requests",
          value: loading ? "..." : summary?.totalRequests ?? 0,
          description: "All requests submitted",
          icon: ClipboardList,
          color: "bg-indigo-100 text-indigo-600",
        },

        {
          title: "Pending Requests",
          value: loading ? "..." : summary?.byStatus?.OPEN ?? 0,
          description: "Waiting for action",
          icon: Clock,
          color: "bg-amber-100 text-amber-600",
        },

        {
          title: "Resolved Requests",
          value: loading ? "..." : summary?.byStatus?.RESOLVED ?? 0,
          description: "Successfully completed",
          icon: CheckCircle2,
          color: "bg-emerald-100 text-emerald-600",
        },


        {
          title: "High Priority",
          value: loading ? "..." : summary?.byPriority?.HIGH ?? 0,
          description: "Requires attention",
          icon: AlertCircle,
          color: "bg-rose-100 text-rose-600",
        },
      ];


      useEffect(() => {
  if (!token) {
    setActivityLoading(false);
    return;
  }

  const fetchActivity = async () => {
    setActivityLoading(true);

    try {
      const result: ActivityResponse = await getDashboardActivity(activityRange);
      setActivity(result.data);
    } catch (error) {
      console.error("Failed to fetch dashboard activity:", error);
      setActivity([]);
    } finally {
      setActivityLoading(false);
    }
  };

  fetchActivity();
}, [token, activityRange]);

    //recect activity graph 
    useEffect(() => {
  if (!token) {
    setRecentLoading(false);
    return;
  }

  const fetchRecentRequests = async () => {
    setRecentLoading(true);

    try {
      const result = await getRequests(1, 5);
      setRecentRequests(result.data);
    } catch (error) {
      console.error("Failed to fetch recent requests:", error);
      setRecentRequests([]);
    } finally {
      setRecentLoading(false);
    }
  };

  fetchRecentRequests();
}, [token]);

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here's what's happening with your workspace.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Activity Graph */}
<div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-lg font-semibold text-gray-900">
        Request Activity
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        Requests created vs resolved over time
      </p>
    </div>

    <div className="flex gap-2">
      {([
        { label: "7 Days", value: "7d" },
        { label: "30 Days", value: "30d" },
        { label: "3 Months", value: "3m" },
      ] as const).map((option) => (
        <button
          key={option.value}
          onClick={() => setActivityRange(option.value)}
          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
            activityRange === option.value
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>

  <div className="mt-8 h-72 w-full">
    {activityLoading ? (
      <div className="flex h-full items-center justify-center text-sm text-gray-400">
        Loading activity...
      </div>
    ) : activity.length === 0 ? (
      <div className="flex h-full items-center justify-center text-sm text-gray-400">
        No activity data available
      </div>
    ) : (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={activity}
          margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />

          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(date) =>
              new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })
            }
            minTickGap={25}
          />

          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip
            labelFormatter={(date) =>
              new Date(String(date) + "T00:00:00").toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            }
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #E5E7EB",
              boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
            }}
          />

          <Line
            type="monotone"
            dataKey="created"
            name="Created"
            stroke="#6366F1"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />

          <Line
            type="monotone"
            dataKey="resolved"
            name="Resolved"
            stroke="#14B8A6"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    )}
  </div>

  <div className="mt-4 flex flex-wrap justify-center gap-6 text-sm">
    <div className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
      <span className="text-gray-600">Requests Created</span>
    </div>

    <div className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
      <span className="text-gray-600">Requests Resolved</span>
    </div>
  </div>
</div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Activity
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your latest workplace requests
            </p>
          </div>

          <button 
            onClick= {() => navigate("/requests")}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all
          </button>
        </div>
        
       
        <div className="mt-6 space-y-4">
          {recentLoading ? (
              <p className="py-10 text-center text-sm text-gray-400">
                  Loading recent requests...
              </p>

          ) : recentRequests.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">
                No recent requests found.
              </p>

          ) : ( recentRequests.map((request) => (
          <div
            key={request.id}
            className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30 sm:flex-row sm:items-center sm:justify-between"
          >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-gray-800">
                  {request.title}
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  {new Date(request.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
                  {request.priority}
                </span>

                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
                  {request.status}
                </span>
              </div>
          </div>
        )))}
      </div>
      </div>
    </div>
  );
}

export default Dashboard;
