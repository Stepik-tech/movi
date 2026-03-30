import { useState, useEffect } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { HomePage } from '@/pages/HomePage';
import { GenresPage } from '@/pages/GenresPage';
import { ContentListPage } from '@/pages/ContentListPage';
import { WatchPage } from '@/pages/WatchPage';
import { ProfilePage } from '@/pages/ProfilePage';
import type { Content, ContentType } from '@/types';
import { Toaster } from '@/components/ui/sonner';
import { User, Film, Tv } from 'lucide-react';

// Demo user creation
const DEMO_USER = {
  email: 'demo@example.com',
  password: 'demo123',
  name: 'Демо Пользователь',
};

type Page = 'home' | 'genres' | 'content-list' | 'watch' | 'profile';

function AppContent() {
  const { state, register, login } = useApp();
  const { isAuthenticated } = state;
  
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedType, setSelectedType] = useState<ContentType>('movie');
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>();
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize demo user on first load
  useEffect(() => {
    const init = async () => {
      // Check if demo user exists
      const success = await login(DEMO_USER.email, DEMO_USER.password);
      if (!success) {
        // Create demo user if doesn't exist
        await register(DEMO_USER.email, DEMO_USER.password, DEMO_USER.name);
      }
      setIsInitialized(true);
    };
    
    if (!isInitialized) {
      init();
    }
  }, [isInitialized, login, register]);

  const handleAuthSuccess = () => {
    setCurrentPage('home');
  };

  const handleSelectType = (type: ContentType) => {
    setSelectedType(type);
    setSelectedGenre(undefined);
    setCurrentPage('genres');
  };

  const handleSelectGenre = (genreId: string) => {
    setSelectedGenre(genreId);
    setCurrentPage('content-list');
  };

  const handleSelectContent = (content: Content) => {
    setSelectedContent(content);
    setCurrentPage('watch');
  };

  const handleBack = () => {
    switch (currentPage) {
      case 'genres':
        setCurrentPage('home');
        break;
      case 'content-list':
        setCurrentPage('genres');
        break;
      case 'watch':
        setCurrentPage('home');
        break;
      case 'profile':
        setCurrentPage('home');
        break;
    }
  };

  const handleLogout = () => {
    setCurrentPage('home');
  };

  // Navigation Bar
  const NavigationBar = () => (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-xl border-t border-white/5">
      <div className="max-w-lg mx-auto px-4">
        <div className="flex items-center justify-around h-16">
          <button
            onClick={() => setCurrentPage('home')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
              currentPage === 'home' ? 'text-red-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Film className="w-5 h-5" />
            <span className="text-xs">Главная</span>
          </button>
          <button
            onClick={() => handleSelectType('movie')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
              selectedType === 'movie' && currentPage !== 'home' ? 'text-red-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Film className="w-5 h-5" />
            <span className="text-xs">Фильмы</span>
          </button>
          <button
            onClick={() => handleSelectType('series')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
              selectedType === 'series' && currentPage !== 'home' ? 'text-blue-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Tv className="w-5 h-5" />
            <span className="text-xs">Сериалы</span>
          </button>
          <button
            onClick={() => setCurrentPage('profile')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
              currentPage === 'profile' ? 'text-purple-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-xs">Профиль</span>
          </button>
        </div>
      </div>
    </nav>
  );

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage 
            onSelectType={handleSelectType} 
            onSelectContent={handleSelectContent}
          />
        );
      case 'genres':
        return (
          <GenresPage
            type={selectedType}
            onSelectGenre={handleSelectGenre}
            onBack={handleBack}
          />
        );
      case 'content-list':
        return (
          <ContentListPage
            type={selectedType}
            selectedGenre={selectedGenre}
            onSelectContent={handleSelectContent}
            onBack={handleBack}
          />
        );
      case 'watch':
        return selectedContent ? (
          <WatchPage
            contentId={selectedContent.id}
            onBack={handleBack}
          />
        ) : null;
      case 'profile':
        return (
          <ProfilePage
            onBack={handleBack}
            onSelectContent={handleSelectContent}
            onLogout={handleLogout}
          />
        );
      default:
        return (
          <HomePage 
            onSelectType={handleSelectType} 
            onSelectContent={handleSelectContent}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {!isAuthenticated ? (
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      ) : (
        <>
          <div className={`${currentPage !== 'watch' ? 'pb-20' : ''}`}>
            {renderPage()}
          </div>
          {currentPage !== 'watch' && <NavigationBar />}
        </>
      )}
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
