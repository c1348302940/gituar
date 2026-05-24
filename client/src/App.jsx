import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './theme/themeContext';
import AppLayout from './components/Layout/AppLayout';
import HomePage from './pages/Home/HomePage';
import LearnPage from './pages/Learn/LearnPage';
import CourseDetailPage from './pages/Learn/LearnDetail/CourseDetailPage';
import PracticePage from './pages/Practice/PracticePage';
import PracticeSession from './pages/Practice/PracticeSession';
import SheetLibraryPage from './pages/SheetLibrary/SheetLibraryPage';
import SheetDetailPage from './pages/SheetLibrary/SheetDetailPage';
import RandomSheetPage from './pages/RandomSheet/RandomSheetPage';
import CheckinPage from './pages/Checkin/CheckinPage';
import ProfilePage from './pages/Profile/ProfilePage';
import SettingsPage from './pages/Profile/SettingsPage';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/learn/course/:id" element={<CourseDetailPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/practice/:type" element={<PracticeSession />} />
            <Route path="/sheets" element={<SheetLibraryPage />} />
            <Route path="/sheets/:id" element={<SheetDetailPage />} />
            <Route path="/random-sheet" element={<RandomSheetPage />} />
            <Route path="/checkin" element={<CheckinPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/settings" element={<SettingsPage />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
