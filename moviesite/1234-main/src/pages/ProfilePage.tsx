import { useState } from 'react';
import { 
  ArrowLeft, 
  Mail, 
  Calendar, 
  Heart, 
  Clock, 
  Settings, 
  LogOut,
  Edit2,
  Camera,
  Trash2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { getContentById } from '@/data/movies';
import type { Content } from '@/types';
import { toast } from 'sonner';

interface ProfilePageProps {
  onBack: () => void;
  onSelectContent: (content: Content) => void;
  onLogout: () => void;
}

export function ProfilePage({ onBack, onSelectContent, onLogout }: ProfilePageProps) {
  const { state, removeFromFavorites, updateUserProfile } = useApp();
  const { currentUser } = state;
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [activeTab, setActiveTab] = useState<'favorites' | 'history' | 'settings'>('favorites');

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Необходимо войти</h1>
          <Button onClick={onBack}>Назад</Button>
        </div>
      </div>
    );
  }

  const favoriteContent = currentUser.favorites
    .map(id => getContentById(id))
    .filter(Boolean) as Content[];

  const watchHistory = currentUser.watchHistory
    .slice(0, 20)
    .map(item => {
      const content = getContentById(item.contentId);
      return content ? { ...item, content } : null;
    })
    .filter(Boolean) as (typeof currentUser.watchHistory[0] & { content: Content })[];

  const handleSaveProfile = () => {
    if (editName.trim()) {
      updateUserProfile({ name: editName.trim() });
      setIsEditing(false);
      toast.success('Профиль обновлен');
    }
  };

  const handleRemoveFavorite = (contentId: string) => {
    removeFromFavorites(contentId);
    toast.success('Удалено из избранного');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Назад</span>
            </button>
            <h1 className="text-xl font-bold text-white">Профиль</h1>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-slate-900/50 rounded-3xl p-8 mb-8">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 via-purple-500 to-blue-500 flex items-center justify-center text-white text-3xl font-bold">
                  {currentUser.name[0].toUpperCase()}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-gray-400 hover:text-white border border-white/10">
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Info */}
              <div className="flex-1 text-center sm:text-left">
                {isEditing ? (
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-48 bg-slate-800 border-white/10 text-white"
                    />
                    <Button 
                      size="sm" 
                      onClick={handleSaveProfile}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Сохранить
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setEditName(currentUser.name);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <h2 className="text-2xl font-bold text-white">{currentUser.name}</h2>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="text-gray-400 hover:text-white"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <p className="text-gray-400 flex items-center gap-2 justify-center sm:justify-start mt-1">
                  <Mail className="w-4 h-4" />
                  {currentUser.email}
                </p>
                <p className="text-gray-500 text-sm flex items-center gap-2 justify-center sm:justify-start mt-1">
                  <Calendar className="w-4 h-4" />
                  На сайте с {new Date(currentUser.createdAt).toLocaleDateString('ru-RU')}
                </p>
              </div>

              {/* Stats */}
              <div className="flex gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{favoriteContent.length}</p>
                  <p className="text-gray-500 text-sm">В избранном</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{watchHistory.length}</p>
                  <p className="text-gray-500 text-sm">Просмотрено</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" />
              Избранное
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                activeTab === 'history'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              История
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                activeTab === 'settings'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
              Настройки
            </button>
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === 'favorites' && (
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Избранное</h3>
                {favoriteContent.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {favoriteContent.map((content) => (
                      <div key={content.id} className="relative group">
                        <button
                          onClick={() => onSelectContent(content)}
                          className="w-full aspect-[2/3] rounded-xl overflow-hidden bg-slate-800"
                        >
                          <img
                            src={content.poster}
                            alt={content.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        </button>
                        <button
                          onClick={() => handleRemoveFavorite(content.id)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <p className="text-white text-sm mt-2 line-clamp-1">{content.title}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Heart className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">У вас пока нет избранного</p>
                    <p className="text-gray-500 text-sm mt-2">Добавляйте фильмы и сериалы в избранное</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <h3 className="text-xl font-bold text-white mb-4">История просмотров</h3>
                {watchHistory.length > 0 ? (
                  <div className="space-y-3">
                    {watchHistory.map((item, index) => (
                      <button
                        key={`${item.contentId}-${index}`}
                        onClick={() => onSelectContent(item.content)}
                        className="w-full flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-colors text-left"
                      >
                        <img
                          src={item.content.poster}
                          alt={item.content.title}
                          className="w-16 h-24 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h4 className="text-white font-medium">{item.content.title}</h4>
                          <p className="text-gray-400 text-sm">
                            {item.content.type === 'movie' ? 'Фильм' : 'Сериал'} • {item.content.year}
                          </p>
                          <p className="text-gray-500 text-sm mt-1">
                            Просмотрено {new Date(item.watchedAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-yellow-400 text-sm">★ {item.content.rating}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Clock className="w-16 h-16 mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">История просмотров пуста</p>
                    <p className="text-gray-500 text-sm mt-2">Начните смотреть фильмы и сериалы</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h3 className="text-xl font-bold text-white mb-4">Настройки аккаунта</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <h4 className="text-white font-medium mb-2">Информация об аккаунте</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">ID пользователя</span>
                        <span className="text-white font-mono">{currentUser.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Email</span>
                        <span className="text-white">{currentUser.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Дата регистрации</span>
                        <span className="text-white">{new Date(currentUser.createdAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-800/50 rounded-xl">
                    <h4 className="text-white font-medium mb-2">Статистика</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">В избранном</span>
                        <span className="text-white">{favoriteContent.length} {favoriteContent.length === 1 ? 'элемент' : favoriteContent.length < 5 ? 'элемента' : 'элементов'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Просмотрено</span>
                        <span className="text-white">{watchHistory.length} {watchHistory.length === 1 ? 'элемент' : watchHistory.length < 5 ? 'элемента' : 'элементов'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onLogout}
                    className="w-full p-4 bg-red-600/20 border border-red-500/30 rounded-xl text-red-400 hover:bg-red-600/30 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-5 h-5" />
                    Выйти из аккаунта
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
