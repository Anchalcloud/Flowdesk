import { API_BASE_URL } from "../config/api";


// login user function
export const loginUser = async (email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",

    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
};


// register user function
export const registerUser = async (name : string, email: string, password: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name,  email, password }),
        });

        const data = await response.json();

        if (!response.ok) { 
            throw new Error(data.message || "Registration failed");
        }

        return data;
}

//forgot password function
export const forgotPassword = async ( email: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({  email }),
        });

        const data = await response.json();

        if (!response.ok) { 
            throw new Error(data.message || "Failed to request password reset");
        }

        return data;
}

//resetPassword
export const resetPassword = async ( token:string, newPassword: string) => {
        const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ token, newPassword }),
        });

        const data = await response.json();

        if (!response.ok) { 
            throw new Error(data.message || "Failed to reset password ");
        }

        return data;
}


//logout function
export const logoutUser = async ( token:string) => {
        const response = await fetch(`${API_BASE_URL}/auth/logout`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        const data = await response.json();

        if (!response.ok) { 
            throw new Error(data.message || "Failed to logout ");
        }

        return data;
}

