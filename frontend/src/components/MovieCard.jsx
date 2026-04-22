import { useNavigate } from 'react-router-dom';

const MovieCard = ({ movie }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/movie/${movie.movie_id}`)}
      className="group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-xl bg-gray-900 shadow-lg transition-all duration-300 group-hover:scale-105">
        <div className="aspect-[2/3] overflow-hidden">
          <img
            src={movie.poster_url || 'https://via.placeholder.com/300x450?text=No+Image'}
            alt={movie.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </div>

        {movie.rating > 0 && (
          <div className="absolute top-3 right-3 bg-black/70 px-2.5 py-1 rounded-lg flex items-center space-x-1">
            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm font-semibold text-white">{movie.rating}</span>
          </div>
        )}
      </div>

      <div className="mt-3 px-1">
        <h3 className="text-base font-semibold text-white group-hover:text-red-500 transition-colors line-clamp-1">
          {movie.title}
        </h3>
        <p className="text-sm text-gray-400 mt-1">{movie.genre}</p>
      </div>
    </div>
  );
};

export default MovieCard;