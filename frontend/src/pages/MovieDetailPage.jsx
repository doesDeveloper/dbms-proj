import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import ShowTimings from '../components/ShowTimings';

const MovieDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [theaters, setTheaters] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMovieDetails();
    fetchCities();
  }, [id]);

  useEffect(() => {
    if (selectedCity) {
      fetchShows(selectedCity);
    }
  }, [selectedCity]);

  const fetchMovieDetails = async () => {
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
    } catch (err) {
      setError('Failed to load movie details');
      console.error('Error fetching movie:', err);
    }
  };

  const fetchCities = async () => {
    try {
      const { data } = await api.get('/shows/cities');
      setCities(data.cities || []);
      if (data.cities && data.cities.length > 0) {
        setSelectedCity(data.cities[0]);
      }
    } catch (err) {
      console.error('Error fetching cities:', err);
    }
  };

  const fetchShows = async (city) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/shows/movie/${id}?city=${city}`);
      setTheaters(data.theaters || []);
      setError('');
    } catch (err) {
      setError('No shows available for this movie');
      setTheaters([]);
    } finally {
      setLoading(false);
    }
  };

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Movie Header */}
      <div className="relative bg-gradient-to-b from-secondary to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Movies
          </button>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster */}
            <div className="w-full md:w-64 flex-shrink-0">
              <img
                src={movie.poster_url || 'https://via.placeholder.com/300x450'}
                alt={movie.title}
                className="w-full rounded-xl shadow-2xl"
              />
            </div>

            {/* Details */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-4">{movie.title}</h1>

              <div className="flex flex-wrap items-center gap-4 mb-6">
                {movie.rating > 0 && (
                  <div className="flex items-center bg-gray-800 px-3 py-1.5 rounded-lg">
                    <svg className="w-5 h-5 text-accent mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-semibold">{movie.rating}/10</span>
                  </div>
                )}
                <span className="bg-gray-800 px-3 py-1.5 rounded-lg text-gray-300">
                  {movie.genre}
                </span>
                <span className="bg-gray-800 px-3 py-1.5 rounded-lg text-gray-300">
                  {movie.language}
                </span>
                <span className="bg-gray-800 px-3 py-1.5 rounded-lg text-gray-300">
                  {movie.duration_min} mins
                </span>
              </div>

              {movie.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-2">About the Movie</h3>
                  <p className="text-gray-300 leading-relaxed">{movie.description}</p>
                </div>
              )}

              {movie.release_date && (
                <p className="text-gray-400">
                  Release Date: {new Date(movie.release_date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* City Selection & Shows */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* City Tabs */}
        {cities.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Select Your City</h2>
            <div className="flex flex-wrap gap-3">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${selectedCity === city
                      ? 'bg-primary text-white shadow-lg shadow-primary/50'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Shows */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">
            Available Shows {selectedCity && `in ${selectedCity}`}
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            </div>
          ) : error ? (
            <div className="card text-center py-12">
              <p className="text-gray-400 text-lg">{error}</p>
            </div>
          ) : theaters.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-400 text-lg">
                No shows available in {selectedCity} for this movie
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {Array.isArray(theaters) && theaters.map((theater) => (
                <ShowTimings key={theater.theater_id} theater={theater} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetailPage;