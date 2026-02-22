import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import RootLayout from './layouts/RootLayout.jsx';
import DiaryView from './pages/DiaryView.jsx';
import ChatView from './pages/ChatView.jsx';
import WrapView from './pages/WrapView.jsx';
import LoginView from './pages/LoginView.jsx';
import RegisterView from './pages/RegisterView.jsx';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginView />} />
          <Route path="/register" element={<RegisterView />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<RootLayout />}>
              <Route index element={<Navigate to="/diary" replace />} />
              <Route path="diary" element={<DiaryView />} />
              <Route path="chat" element={<ChatView />} />
              <Route path="wrap" element={<WrapView />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
