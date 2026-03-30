import { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Star,
  Heart,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getContentById, getCommentsByContentId } from '@/data/movies';
import { useApp } from '@/context/AppContext';
import type { Comment, Episode } from '@/types';
import { toast } from 'sonner';

interface WatchPageProps {
  contentId: string;
  onBack: () => void;
}

export function WatchPage({ contentId, onBack }: WatchPageProps) {
  const content = getContentById(contentId);
  const { state, addToFavorites, removeFromFavorites, isInFavorites, addComment, likeComment, dislikeComment, addToWatchHistory } = useApp();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(
    content?.type === 'series' && content.episodes ? content.episodes[0] : null
  );
  const [commentText, setCommentText] = useState('');

  const [localComments, setLocalComments] = useState<Comment[]>([]);
  const [userVotes, setUserVotes] = useState<Record<string, 'like' | 'dislike'>>({});
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  // Load comments
  useEffect(() => {
    const contentComments = getCommentsByContentId(contentId);
    // Also check state comments
    const stateComments = state.comments.filter(c => c.contentId === contentId);
    const allComments = [...contentComments, ...stateComments];
    // Remove duplicates
    const uniqueComments = allComments.filter((comment, index, self) => 
      index === self.findIndex(c => c.id === comment.id)
    );
    setLocalComments(uniqueComments);
  }, [contentId, state.comments]);

  // Track watch history
  useEffect(() => {
    if (content) {
      addToWatchHistory(
        content.id, 
        content.type, 
        selectedEpisode?.id,
        progress
      );
    }
  }, [contentId, selectedEpisode?.id]);

  if (!content) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Контент не найден</h1>
          <Button onClick={onBack} variant="outline">Назад</Button>
        </div>
      </div>
    );
  }

  const inFavorites = isInFavorites(content.id);
  const episodes = content.type === 'series' ? content.episodes?.filter(e => e.season === selectedSeason) || [] : [];
  const allSeasons = content.type === 'series' 
    ? [...new Set(content.episodes?.map(e => e.season) || [])]
    : [];

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(progress);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (videoRef.current) {
      videoRef.current.currentTime = (newProgress / 100) * videoRef.current.duration;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume / 100;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (playerRef.current) {
      if (!isFullscreen) {
        playerRef.current.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleFavoriteToggle = () => {
    if (inFavorites) {
      removeFromFavorites(content.id);
      toast.success('Удалено из избранного');
    } else {
      addToFavorites(content.id);
      toast.success('Добавлено в избранное');
    }
  };

  const handleSubmitComment = () => {
    if (!state.currentUser) {
      toast.error('Войдите, чтобы оставить комментарий');
      return;
    }
    if (!commentText.trim()) return;

    addComment(content.id, commentText);
    setCommentText('');
    toast.success('Комментарий добавлен');
  };

  const handleLikeComment = (commentId: string) => {
    if (!state.currentUser) {
      toast.error('Войдите, чтобы оценить комментарий');
      return;
    }
    if (userVotes[commentId] === 'like') return;
    
    likeComment(commentId);
    setUserVotes(prev => ({ ...prev, [commentId]: 'like' }));
    
    // Update local comments
    setLocalComments(prev => prev.map(c => 
      c.id === commentId ? { ...c, likes: c.likes + 1 } : c
    ));
  };

  const handleDislikeComment = (commentId: string) => {
    if (!state.currentUser) {
      toast.error('Войдите, чтобы оценить комментарий');
      return;
    }
    if (userVotes[commentId] === 'dislike') return;
    
    dislikeComment(commentId);
    setUserVotes(prev => ({ ...prev, [commentId]: 'dislike' }));
    
    // Update local comments
    setLocalComments(prev => prev.map(c => 
      c.id === commentId ? { ...c, dislikes: c.dislikes + 1 } : c
    ));
  };

  const currentVideoUrl = selectedEpisode?.videoUrl || content.videoUrl;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Назад</span>
            </button>
            <h1 className="text-lg font-semibold text-white truncate max-w-md">{content.title}</h1>
            <button
              onClick={handleFavoriteToggle}
              className={`p-2 rounded-xl transition-colors ${
                inFavorites 
                  ? 'bg-red-500/20 text-red-400' 
                  : 'bg-slate-800 text-gray-400 hover:text-white'
              }`}
            >
              <Heart className={`w-5 h-5 ${inFavorites ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Video Player */}
            <div 
              ref={playerRef}
              className="relative aspect-video bg-black rounded-2xl overflow-hidden group"
            >
              <video
                ref={videoRef}
                src={currentVideoUrl}
                className="w-full h-full"
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => setIsPlaying(false)}
                poster={content.backdrop}
              />
              
              {/* Play Overlay */}
              {!isPlaying && (
                <div 
                  className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
                  onClick={handlePlayPause}
                >
                  <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-600/50 hover:scale-110 transition-transform">
                    <Play className="w-10 h-10 text-white ml-1" />
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* Progress */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={handleSeek}
                  className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer mb-4"
                />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button onClick={handlePlayPause} className="text-white hover:text-red-400 transition-colors">
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </button>
                    <button onClick={toggleMute} className="text-white hover:text-red-400 transition-colors">
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <button onClick={toggleFullscreen} className="text-white hover:text-red-400 transition-colors">
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="mt-6">
              <h1 className="text-2xl font-bold text-white mb-2">{content.title}</h1>
              <p className="text-gray-400 text-sm mb-4">{content.originalTitle}</p>
              
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <span className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  {content.rating}
                </span>
                <span className="text-gray-400">{content.year}</span>
                <span className="text-gray-400">{content.ageRating}</span>
                {content.duration && (
                  <span className="text-gray-400">{content.duration} мин</span>
                )}
                {content.seasons && (
                  <span className="text-gray-400">{content.seasons} сезонов</span>
                )}
              </div>

              <p className="text-gray-300 leading-relaxed mb-6">{content.description}</p>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Режиссер:</span>
                  <p className="text-white">{content.director.join(', ')}</p>
                </div>
                <div>
                  <span className="text-gray-500">В ролях:</span>
                  <p className="text-white">{content.cast.slice(0, 3).join(', ')}</p>
                </div>
                <div>
                  <span className="text-gray-500">Страна:</span>
                  <p className="text-white">{content.country}</p>
                </div>
                <div>
                  <span className="text-gray-500">Жанры:</span>
                  <p className="text-white">{content.genre.join(', ')}</p>
                </div>
              </div>
            </div>

            {/* Comments */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Комментарии ({localComments.length})
              </h2>

              {/* Add Comment */}
              {state.currentUser && (
                <div className="flex gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-medium">
                    {state.currentUser.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex gap-2">
                      <Input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Напишите комментарий..."
                        className="flex-1 bg-slate-800 border-white/10 text-white"
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmitComment()}
                      />
                      <Button 
                        onClick={handleSubmitComment}
                        disabled={!commentText.trim()}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-4">
                {localComments.map((comment) => (
                  <div key={comment.id} className="flex gap-3 p-4 bg-slate-900/50 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-medium shrink-0">
                      {comment.userName[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-medium">{comment.userName}</span>
                        <span className="text-gray-500 text-sm">
                          {new Date(comment.createdAt).toLocaleDateString('ru-RU')}
                        </span>
                      </div>
                      <p className="text-gray-300 mb-2">{comment.text}</p>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => handleLikeComment(comment.id)}
                          className={`flex items-center gap-1 text-sm transition-colors ${
                            userVotes[comment.id] === 'like' ? 'text-green-400' : 'text-gray-500 hover:text-green-400'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          {comment.likes}
                        </button>
                        <button 
                          onClick={() => handleDislikeComment(comment.id)}
                          className={`flex items-center gap-1 text-sm transition-colors ${
                            userVotes[comment.id] === 'dislike' ? 'text-red-400' : 'text-gray-500 hover:text-red-400'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                          {comment.dislikes}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - Episodes */}
          {content.type === 'series' && content.episodes && (
            <div className="lg:col-span-1">
              <div className="bg-slate-900/50 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Эпизоды</h3>
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(parseInt(e.target.value))}
                    className="bg-slate-800 border border-white/10 text-white rounded-lg px-3 py-1 text-sm"
                  >
                    {allSeasons.map(season => (
                      <option key={season} value={season}>Сезон {season}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {episodes.map((episode) => (
                    <button
                      key={episode.id}
                      onClick={() => {
                        setSelectedEpisode(episode);
                        setIsPlaying(false);
                        if (videoRef.current) {
                          videoRef.current.currentTime = 0;
                        }
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                        selectedEpisode?.id === episode.id
                          ? 'bg-red-600/20 border border-red-500/30'
                          : 'bg-slate-800/50 hover:bg-slate-800'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg bg-slate-700 flex items-center justify-center text-white font-bold">
                        {episode.episode}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{episode.title}</p>
                        <p className="text-gray-500 text-xs">{episode.duration} мин</p>
                      </div>
                      {selectedEpisode?.id === episode.id && (
                        <Play className="w-4 h-4 text-red-400" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
