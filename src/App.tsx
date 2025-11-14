import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import GroupsList from "./components/GroupsList";
import GroupDetail from "./components/GroupDetail";
import FlashcardsTraining from "./components/FlashcardsTraining";
import TypingPractice from "./components/TypingPractice";
import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <div>
        <nav className="nav">
          <div className="nav-content">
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
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Navigate to="/groups" replace />} />
            <Route path="/groups" element={<GroupsList />} />
            <Route path="/groups/:groupId" element={<GroupDetail />} />
            <Route path="/flashcards" element={<FlashcardsTraining />} />
            <Route path="/typing" element={<TypingPractice />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
