import { useAuth } from "./contexts/authentication";
import AuthenticatedApp from "./AuthenticatedApp";
import UnauthenticatedApp from "./UnauthenticatedApp";

function App() {
  const { isAuthenticated, state } = useAuth();

  // รอเช็ก token และดึง user ให้เสร็จก่อน แล้วค่อยเลือกชุด route
  if (state.getUserLoading !== false) {
    return <p>Loading...</p>;
  }

  return isAuthenticated ? <AuthenticatedApp /> : <UnauthenticatedApp />;
}

export default App;