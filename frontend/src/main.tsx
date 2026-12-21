import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router';
import './index.css'
import HomePage from './HomePage/HomePage.tsx';
import MainPage from './MainPage/MainPage.tsx';
import SignupPage from './AuthForms/SignupPage.tsx';
import LoginPage from './AuthForms/LoginPage.tsx';
import { Routes, Route, Link } from 'react-router';


createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/calculator" element={<MainPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  </BrowserRouter>
)
