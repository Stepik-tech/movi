import { Film, Tv, TrendingUp, Star, Clock } from 'lucide-react';
import { movies, series, getTopRated, getNewest } from '@/data/movies';
import type { Content } from '@/types';

interface HomePageProps {
  onSelectType: (type: 'movie' | 'series') => void;
  onSelectContent: (content: Content) => void;
}

export function HomePage({ onSelectType, onSelectContent }: HomePageProps) {
  const topMovies = getTopRated('movie', 5);
  const topSeries = getTopRated('series', 5);
  const newestMovies = getNewest('movie', 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950 z-10" />
          <img
            src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop"
            alt="Cinema"
            className="w-full h-full object-cover opacity-40"
          />
        </div>

        {/* Content */}
        <div className="relative z-20 text-center px-4">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Добро пожаловать в{' '}
            <span className="bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
              CineStream
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Тысячи фильмов и сериалов в отличном качестве. Выбирайте, что хотите посмотреть сегодня.
          </p>

          {/* Selection Cards */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={() => onSelectType('movie')}
              className="group relative bg-gradient-to-br from-red-600/20 to-red-800/20 border border-red-500/30 hover:border-red-500/60 rounded-3xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-red-500/20"
            >
              <div className="absolute inset-0 bg-red-600/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-red-500 to-red-700 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-red-500/30 group-hover:shadow-red-500/50 transition-shadow">
                  <Film className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Фильмы</h2>
                <p className="text-gray-400">{movies.length}+ фильмов разных жанров</p>
              </div>
            </button>

            <button
              onClick={() => onSelectType('series')}
              className="group relative bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 hover:border-blue-500/60 rounded-3xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20"
            >
              <div className="absolute inset-0 bg-blue-600/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-shadow">
                  <Tv className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Сериалы</h2>
                <p className="text-gray-400">{series.length}+ сериалов на любой вкус</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Section */}
      <div className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Top Movies */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <TrendingUp className="w-6 h-6 text-red-500" />
              <h2 className="text-3xl font-bold text-white">Топ фильмов</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {topMovies.map((movie) => (
                <ContentCard key={movie.id} content={movie} onClick={() => onSelectContent(movie)} />
              ))}
            </div>
          </div>

          {/* Top Series */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-8">
              <Star className="w-6 h-6 text-yellow-500" />
              <h2 className="text-3xl font-bold text-white">Топ сериалов</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {topSeries.map((item) => (
                <ContentCard key={item.id} content={item} onClick={() => onSelectContent(item)} />
              ))}
            </div>
          </div>

          {/* New Arrivals */}
          <div>
            <div className="flex items-center gap-3 mb-8">
              <Clock className="w-6 h-6 text-green-500" />
              <h2 className="text-3xl font-bold text-white">Новинки 2025-2026</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {newestMovies.map((movie) => (
                <ContentCard key={movie.id} content={movie} onClick={() => onSelectContent(movie)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ContentCardProps {
  content: Content;
  onClick: () => void;
}

function ContentCard({ content, onClick }: ContentCardProps) {
  return (
    <button
      onClick={onClick}
      className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-slate-800 transition-all duration-300 hover:scale-105 hover:shadow-xl"
    >
      <img
        src={content.poster}
        alt={content.title}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">{content.title}</h3>
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 text-sm">★ {content.rating}</span>
            <span className="text-gray-400 text-sm">{content.year}</span>
          </div>
        </div>
      </div>
      <div className="absolute top-2 right-2">
        <span className="bg-black/70 text-white text-xs px-2 py-1 rounded">
          {content.type === 'movie' ? 'Фильм' : 'Сериал'}
        </span>
      </div>
    </button>
  );
}
