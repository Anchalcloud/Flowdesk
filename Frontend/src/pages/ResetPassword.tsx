import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";

function  ResetPassword(){

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
    
            e.preventDefault();
            setError("");

            if (!token) {
                    setError("Invalid or missing reset token");
                    return;
                }

                if (newPassword.length < 8) {
                    setError("Password must be at least 8 characters");
                    return;
                }

                if (newPassword !== confirmPassword) {
                    setError("Passwords do not match");
                    return;
                }
            setLoading(true);
    
            try {
                await resetPassword(token, newPassword);
                navigate("/login", { replace: true });

            } catch (err) {
                      setError(err instanceof Error ? err.message : "Failed to reset password");
            } finally {
                      setLoading(false);
            }
    }

    return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">FlowDesk</h1>
          <p className="mt-2 text-sm text-gray-500">
              Create a new password for your account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter your new password"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your confirm password"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>


          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

    
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60"
          >  Reset Password
            {loading ? "Reseting..." : "Reseting"}
          </button>

        </form>
      </div>
    </div>
  );

}

export default ResetPassword;