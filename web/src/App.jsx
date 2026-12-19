import { Route, Routes, useLocation } from "react-router";
import SiteFooter from "./components/SiteFooter.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import ConversationPage from "./pages/ConversationPage.jsx";
import ConversationsPage from "./pages/ConversationsPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import NewConversationPage from "./pages/NewConversationPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import RepositoriesPage from "./pages/RepositoriesPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";

export const HOME_PATH = "/";

export default function App() {
  const location = useLocation();

  if (location.pathname === HOME_PATH) {
    return <HomePage />;
  }

  return (
    <div className="layout">
      <SiteHeader />
      <main className="site-main">
        <Routes>
          <Route path="/account" element={<AccountPage />} />
          <Route path="/repositories" element={<RepositoriesPage />} />
          <Route path="/repositories/:linkId/ask" element={<NewConversationPage />} />
          <Route path="/repositories/:linkId/search" element={<SearchPage />} />
          <Route path="/repositories/:linkId/overview" element={<OverviewPage />} />
          <Route path="/conversations" element={<ConversationsPage />} />
          <Route path="/conversations/:conversationId" element={<ConversationPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
