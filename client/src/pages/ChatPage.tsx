import { useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/authentication";

function ChatPage() {
  const { state, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div>
      <h1>Chat</h1>
      <p>Hello, {state.user?.displayName}</p>
      <button className="btn btn-secondary" type="button" onClick={handleLogout}>
        Log out
      </button>
    </div>
  );
}

export default ChatPage;