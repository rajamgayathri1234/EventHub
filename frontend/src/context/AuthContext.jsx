import React, {
    createContext,
    useContext,
    useState
} from "react";

const AuthContext = createContext(null);

function getStoredUser() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return {
        token,
        name: localStorage.getItem("name"),
        role: localStorage.getItem("role")
    };
}

export function AuthProvider({ children }) {

    const [user, setUser] = useState(getStoredUser);

    function login(data) {

        localStorage.setItem("token", data.access_token);
        localStorage.setItem("name", data.name);
        localStorage.setItem("role", data.role);

        setUser(getStoredUser());
    }

    function logout() {

        localStorage.removeItem("token");
        localStorage.removeItem("name");
        localStorage.removeItem("role");

        setUser(null);
    }

    React.useEffect(() => {
        function syncUser() {
            setUser(getStoredUser());
        }

        window.addEventListener("auth-change", syncUser);
        window.addEventListener("storage", syncUser);

        return () => {
            window.removeEventListener("auth-change", syncUser);
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}