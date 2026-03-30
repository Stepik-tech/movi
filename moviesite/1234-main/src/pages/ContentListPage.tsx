import { useState, useMemo } from 'react';
import { ArrowLeft, Search, Star, Calendar, Filter, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { movies, series, movieGenres, seriesGenres } from '@/data/movies';
import type { Content, ContentType } from '@/types';

interface ContentListPageProps {
  type: ContentType;
  selectedGenre?: string;
  onSelectContent: (content: Content) => void;
  onBack: () => void;
}

export function ContentListPage({ type, selectedGenre, onSelectContent, onBack }: ContentListPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [yearFilter, setYearFilter] = useState<number | null>(null);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'rating' | 'year' | 'newest'>('rating');

  const content = type === 'movie' ? movies : series;
  const genres = type === 'movie' ? movieGenres : seriesGenres;
  const currentGenre = selectedGenre ? genres.find(g => g.id === selectedGenre) : null;

  const filteredContent = useMemo(() => {
    let filtered = [...content];

    // Filter by genre
    if (selectedGenre) {
      filtered = filtered.filter(item => item.genre.includes(selectedGenre));
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.cast.some(actor => actor.toLowerCase().includes(query))
      );
    }

    // Filter by year
    if (yearFilter) {
      filtered = filtered.filter(item => item.year === yearFilter);
    }

    // Filter by rating
    if (ratingFilter) {
      filtered = filtered.filter(item => item.rating >= ratingFilter);
    }

    // Sort
    switch (sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'year':
        filtered.sort((a, b) => b.year - a.year);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
        break;
    }

    return filtered;
  }, [content, selectedGenre, searchQuery, yearFilter, ratingFilter, sortBy]);

  const years = [2026, 2025];
  const ratings = [9, 8, 7, 6];

  const clearFilters = () => {
    setYearFilter(null);
    setRatingFilter(null);
    setSortBy('rating');
  };

  const hasActiveFilters = yearFilter || ratingFilter || sortBy !== 'rating';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Назад</span>
            </button>

            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-800/50 border-white/10 text-white pl-10 pr-4 py-2 rounded-xl focus:border-red-500 focus:ring-red-500/20 placeholder:text-gray-500"
                />
              </div>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors shrink-0 ${
                showFilters || hasActiveFilters
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-slate-800/50 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Фильтры</span>
              {hasActiveFilters && (
                <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {[yearFilter, ratingFilter].filter(Boolean).length + (sortBy !== 'rating' ? 1 : 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-slate-900/80 backdrop-blur-xl border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Year Filter */}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <select
                  value={yearFilter || ''}
                  onChange={(e) => setYearFilter(e.target.value ? parseInt(e.target.value) : null)}
                  className="bg-slate-800 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                >
                  <option value="">Все годы</option>
                  {years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Rating Filter */}
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <select
                  value={ratingFilter || ''}
                  onChange={(e) => setRatingFilter(e.target.value ? parseInt(e.target.value) : null)}
                  className="bg-slate-800 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                >
                  <option value="">Все рейтинги</option>
                  {ratings.map(rating => (
                    <option key={rating} value={rating}>{rating}+</option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'rating' | 'year' | 'newest')}
                  className="bg-slate-800 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
                >
                  <option value="rating">По рейтингу</option>
                  <option value="year">По году</option>
                  <option value="newest">Сначала новые</option>
                </select>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-red-400 hover:text-red-300 text-sm"
                >
                  <X className="w-4 h-4" />
                  Сбросить
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <main className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              {currentGenre ? currentGenre.nameRu : type === 'movie' ? 'Все фильмы' : 'Все сериалы'}
            </h1>
            <p className="text-gray-400">
              Найдено: {filteredContent.length} {type === 'movie' ? 'фильмов' : 'сериалов'}
            </p>
          </div>

          {/* Grid */}
          {filteredContent.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredContent.map((item) => (
                <ContentCard key={item.id} content={item} onClick={() => onSelectContent(item)} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Ничего не найдено</h3>
              <p className="text-gray-400">Попробуйте изменить параметры поиска или фильтры</p>
            </div>
          )}
        </div>
      </main>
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
          {content.duration && (
            <p className="text-gray-400 text-xs mt-1">{content.duration} мин</p>
          )}
          {content.seasons && (
            <p className="text-gray-400 text-xs mt-1">{content.seasons} сезонов</p>
          )}
        </div>
      </div>
      <div className="absolute top-2 right-2">
        <span className="bg-black/70 text-white text-xs px-2 py-1 rounded">
          {content.ageRating}
        </span>
      </div>
    </button>
  );
}
