import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser , loginUser} from "../services/authService";
import { useAuth } from "../context/AuthContext";


function  Register(){

    const [name,setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
    
        try {
          await registerUser(name, email, password);

          const loginData = await loginUser(email, password);
          login(loginData.access_token, loginData.user);

          navigate("/", { replace: true });

        } catch (err) {
          setError(err instanceof Error ? err.message : "Register failed");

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
                Create your FlowDesk account
            </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">

            <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p> Already have an account? 
            <Link 
                to="/login"
                className="font-semibold text-indigo-500 hover:text-indigo-600"
            >Sign In</Link> 
        </p>

        </form>
      </div>
    </div>
  );
    
}

export default Register;