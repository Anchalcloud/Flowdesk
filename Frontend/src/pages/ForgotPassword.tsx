import { useState } from "react";
import {  Link } from "react-router-dom";
import { forgotPassword} from "../services/authService";


function  ForgotPassword(){

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {

        e.preventDefault();
        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            await forgotPassword( email);
            setSuccess(true);
        } catch (err) {
                  setError(err instanceof Error ? err.message : "Failed to send reset link");
        } finally {
                  setLoading(false);
        }

};
    return(

        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900">FlowDesk</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Reset your account password
                    </p>
                </div>

                {success ? (
                    <div className="space-y-5 text-center">
                        <p className="text-sm text-green-600">
                            If an account exists with this email, a password reset link has been sent.
                        </p>
                        <Link
                           to="/login"
                           className="block w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                        >
                            Back to Sign In
                        </Link>
                    </div>

                ) : (

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                               Email address
                            </label>

                            <input
                               type="email"
                               value={email}
                               onChange={(e) => setEmail(e.target.value)}
                               placeholder="Enter your registered email"
                               required
                               className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        {error && <p className="text-sm text-red-500">{error}</p>}

                        <button
                           type="submit"
                           disabled={loading}
                           className="w-full rounded-xl bg-indigo-500 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60"
                        >
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>

                        <p className="text-center text-sm text-gray-600">
                            Remember your password?{" "}
                            
                            <Link to="/login" className="font-semibold text-indigo-500 hover:text-indigo-600">
                                Sign In
                            </Link>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
       
}

export default ForgotPassword;