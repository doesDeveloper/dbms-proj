import { useState, useEffect } from 'react';
import api from '../api/axios';
import MovieCard from '../components/MovieCard';

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCities();
    fetchMovies();
  }, []);

  useEffect(() => {
    if (selectedCity) {
      fetchMoviesByCity(selectedCity);
    } else {
      fetchMovies();
    }
  }, [selectedCity]);

  const fetchCities = async () => {
    try {
      const { data } = await api.get('/shows/cities');
      setCities(data.cities || []);
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/movies');
      setMovies(data.movies || []);
      setError('');
    } catch (err) {
      setError('Failed to load movies. Please try again.');
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMoviesByCity = async (city) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/movies/city/${city}`);
      setMovies(data.movies || []);
      setError('');
    } catch (err) {
      setError('Failed to load movies for this city.');
      console.error('Error fetching movies by city:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/20 to-accent/20 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Book Your Favorite Movies
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl">
            Experience the magic of cinema. Book your tickets now and enjoy the show!
          </p>
        </div>
      </div>

      {/* City Filter */}
      <div className="bg-secondary/50 border-b border-gray-800 sticky top-16 z-40 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4 overflow-x-auto pb-2 scrollbar-hide">
            <span className="text-gray-400 text-sm font-medium whitespace-nowrap">
              Filter by city:
            </span>
            <button
              onClick={() => setSelectedCity('')}
              className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                selectedCity === ''
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All Cities
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  selectedCity === city
                    ? 'bg-primary text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 text-lg">{error}</p>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">
              {selectedCity 
                ? `No movies available in ${selectedCity}` 
                : 'No movies available at the moment'}
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-white mb-6">
              {selectedCity ? `Now Showing in ${selectedCity}` : 'Now Showing'}
              <span className="text-gray-500 text-lg ml-2">({movies.length})</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {movies.map((movie) => (
                <MovieCard key={movie.movie_id} movie={movie} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;