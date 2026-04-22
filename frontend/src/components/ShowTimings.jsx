import { useNavigate } from 'react-router-dom';

const ShowTimings = ({ theater }) => {
  const navigate = useNavigate();

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.toString().split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (!theater || !theater.shows) return null;

  return (
    <div
      style={{ background: '#1F1F1F' }}
      className="rounded-xl p-6 shadow-lg border border-gray-800 mb-4"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">
          {theater.theater_name}
        </h3>
        <p className="text-sm text-gray-400">
          {theater.address || theater.city}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {Array.isArray(theater.shows) && theater.shows.map((show) => (
          <button
            key={show.show_id}
            onClick={() => navigate(`/seats/${show.show_id}`)}
            disabled={show.available_seats === 0}
            className={`px-5 py-3 rounded-lg border-2 transition-all duration-200 ${
              show.available_seats === 0
                ? 'bg-gray-900 border-gray-800 text-gray-600 cursor-not-allowed'
                : 'bg-gray-800 border-gray-700 hover:border-red-600 hover:bg-gray-700 text-white cursor-pointer'
            }`}
          >
            <div className="text-base font-semibold">
              {formatTime(show.show_time)}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              ₹{show.price}
            </div>
            {show.available_seats <= 10 && show.available_seats > 0 && (
              <div className="text-xs text-amber-500 mt-1">
                {show.available_seats} left
              </div>
            )}
            {show.available_seats === 0 && (
              <div className="text-xs text-red-500 mt-1">
                Sold Out
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ShowTimings;