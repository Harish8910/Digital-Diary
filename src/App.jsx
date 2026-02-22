import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import RootLayout from './layouts/RootLayout.jsx';
import DiaryView from './pages/DiaryView.jsx';
import ChatView from './pages/ChatView.jsx';
import WrapView from './pages/WrapView.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Navigate to="/diary" replace />} />
          <Route path="diary" element={<DiaryView />} />
          <Route path="chat" element={<ChatView />} />
          <Route path="wrap" element={<WrapView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
