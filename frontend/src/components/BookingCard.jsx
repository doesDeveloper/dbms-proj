const BookingCard = ({ booking, onCancel }) => {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const isPast = () => {
    const showDateTime = new Date(`${booking.show_date}T${booking.show_time}`);
    return showDateTime < new Date();
  };

  return (
    <div className="card">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Poster */}
        <div className="w-full md:w-32 h-48 md:h-auto rounded-lg overflow-hidden flex-shrink-0">
          <img 
            src={booking.poster_url || 'https://via.placeholder.com/200x300'} 
            alt={booking.movie_title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">
                {booking.movie_title}
              </h3>
              <p className="text-sm text-gray-400">
                {booking.genre} • {booking.language} • {booking.duration_min} mins
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              booking.status === 'confirmed' 
                ? 'bg-green-900/30 text-green-400 border border-green-800' 
                : 'bg-red-900/30 text-red-400 border border-red-800'
            }`}>
              {booking.status.toUpperCase()}
            </span>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-300">
              <svg className="w-4 h-4 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">{booking.theater_name}, {booking.city}</span>
            </div>

            <div className="flex items-center text-gray-300">
              <svg className="w-4 h-4 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">
                {formatDate(booking.show_date)} at {formatTime(booking.show_time)}
              </span>
            </div>

            <div className="flex items-center text-gray-300">
              <svg className="w-4 h-4 mr-2 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
              <span className="text-sm">
                Seats: <span className="font-semibold text-white">{booking.seats.join(', ')}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-700">
            <div>
              <p className="text-sm text-gray-400">Total Amount</p>
              <p className="text-2xl font-bold text-primary">₹{booking.total_amount}</p>
            </div>

            {booking.status === 'confirmed' && !isPast() && (
              <button
                onClick={() => onCancel(booking.booking_id)}
                className="bg-red-900/30 hover:bg-red-900/50 text-red-400 px-4 py-2 rounded-lg border border-red-800 transition-all"
              >
                Cancel Booking
              </button>
            )}

            {isPast() && (
              <span className="text-sm text-gray-500 italic">Show Completed</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-500">
        Booking ID: {booking.booking_id} • Booked on {new Date(booking.booked_at).toLocaleString('en-IN')}
      </div>
    </div>
  );
};

export default BookingCard;