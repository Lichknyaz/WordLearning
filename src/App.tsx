import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import GroupsList from "./components/GroupsList";
import GroupDetail from "./components/GroupDetail";
import FlashcardsTraining from "./components/FlashcardsTraining";
import TypingPractice from "./components/TypingPractice";
import { api, removeToken } from "./utils/api";
import "./index.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    // Проверяем наличие токена перед запросом
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setIsAuthenticated(false);
      return;
    }

    try {
      const result = await api.verifyToken();
      setIsAuthenticated(result.valid);
      if (result.valid && result.user) {
        setUsername(result.user.username);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    setIsAuthenticated(false);
    setUsername("");
  };

  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLogin={checkAuth} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div>
        <nav className="nav">
          <div className="nav-content">
            <div style={{ flex: 1 }}>
              <NavLink
                to="/groups"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Groups
              </NavLink>
              <NavLink
                to="/flashcards"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Flashcards Training
              </NavLink>
              <NavLink
                to="/typing"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Typing Practice
              </NavLink>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
              <span style={{ color: "#666" }}>Hello, {username}</span>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Navigate to="/groups" replace />} />
            <Route path="/groups" element={<GroupsList />} />
            <Route path="/groups/:groupId" element={<GroupDetail />} />
            <Route path="/flashcards" element={<FlashcardsTraining />} />
            <Route path="/typing" element={<TypingPractice />} />
            <Route path="/login" element={<Navigate to="/groups" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
