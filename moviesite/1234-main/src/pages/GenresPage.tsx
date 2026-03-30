import { ArrowLeft, Film, Tv, Ghost, Heart, Laugh, Sword, Eye, Rocket, Theater, Mountain, Scale, Sparkles } from 'lucide-react';
import { movieGenres, seriesGenres } from '@/data/movies';
import type { ContentType } from '@/types';

interface GenresPageProps {
  type: ContentType;
  onSelectGenre: (genreId: string) => void;
  onBack: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  Ghost,
  Heart,
  Laugh,
  Sword,
  Eye,
  Rocket,
  Theater,
  Mountain,
  Scale,
  Sparkles,
};

export function GenresPage({ type, onSelectGenre, onBack }: GenresPageProps) {
  const genres = type === 'movie' ? movieGenres : seriesGenres;
  const isMovie = type === 'movie';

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
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isMovie ? 'bg-gradient-to-br from-red-500 to-red-700' : 'bg-gradient-to-br from-blue-500 to-blue-700'
              }`}>
                {isMovie ? <Film className="w-5 h-5 text-white" /> : <Tv className="w-5 h-5 text-white" />}
              </div>
              <h1 className="text-xl font-bold text-white">
                {isMovie ? 'Фильмы' : 'Сериалы'}
              </h1>
            </div>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              Выберите жанр
            </h2>
            <p className="text-gray-400 text-lg">
              {isMovie 
                ? 'Найдите фильм по своему вкусу' 
                : 'Откройте для себя новые сериалы'}
            </p>
          </div>

          {/* Genres Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {genres.map((genre) => {
              const Icon = iconMap[genre.icon] || Film;
              return (
                <button
                  key={genre.id}
                  onClick={() => onSelectGenre(genre.id)}
                  className="group relative bg-slate-800/50 border border-white/10 hover:border-white/30 rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity ${
                    isMovie 
                      ? 'bg-gradient-to-br from-red-600/10 to-red-800/10' 
                      : 'bg-gradient-to-br from-blue-600/10 to-blue-800/10'
                  }`} />
                  <div className="relative">
                    <div className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${
                      isMovie 
                        ? 'bg-gradient-to-br from-red-500 to-red-700 group-hover:shadow-lg group-hover:shadow-red-500/30' 
                        : 'bg-gradient-to-br from-blue-500 to-blue-700 group-hover:shadow-lg group-hover:shadow-blue-500/30'
                    }`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-1">{genre.nameRu}</h3>
                    <p className="text-gray-500 text-sm">{genre.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
