import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const SeatSelectionPage = () => {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [show, setShow] = useState(null);
  const [seatMap, setSeatMap] = useState({});
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchShowDetails();
    fetchSeats();
  }, [showId, user]);

  const fetchShowDetails = async () => {
    try {
      const { data } = await api.get(`/shows/${showId}`);
      setShow(data.show);
    } catch (err) {
      setError('Failed to load show details');
      console.error('Error fetching show:', err);
    }
  };

  const fetchSeats = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/seats/show/${showId}`);
      setSeatMap(data.seat_map || {});
      setError('');
    } catch (err) {
      setError('Failed to load seats');
      console.error('Error fetching seats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.is_booked) return;

    const isSelected = selectedSeats.find(s => s.seat_id === seat.seat_id);
    
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s.seat_id !== seat.seat_id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleBooking = async () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }

    setBooking(true);
    try {
      const seatIds = selectedSeats.map(s => s.seat_id);
      const { data } = await api.post('/bookings', {
        show_id: parseInt(showId),
        seat_ids: seatIds
      });

      navigate('/bookings', { 
        state: { 
          message: 'Booking confirmed successfully!',
          bookingId: data.booking.booking_id 
        } 
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed. Please try again.');
      // Refresh seats in case some were booked by others
      fetchSeats();
      setSelectedSeats([]);
    } finally {
      setBooking(false);
    }
  };

  const totalAmount = selectedSeats.length * (show?.price || 0);

  if (!show || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <button
          onClick={() => navigate(`/movie/${show.movie_id}`)}
          className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Shows
        </button>

        {/* Movie Info */}
        <div className="card mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">{show.movie_title}</h1>
              <p className="text-gray-400 mb-1">{show.theater_name}, {show.city}</p>
              <p className="text-gray-400">
                {new Date(show.show_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })} • {new Date(`2000-01-01T${show.show_time}`).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Ticket Price</p>
              <p className="text-2xl font-bold text-primary">₹{show.price}</p>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mb-8 card">
          <div className="flex items-center">
            <div className="seat seat-available mr-2"></div>
            <span className="text-sm text-gray-400">Available</span>
          </div>
          <div className="flex items-center">
            <div className="seat seat-selected mr-2"></div>
            <span className="text-sm text-gray-400">Selected</span>
          </div>
          <div className="flex items-center">
            <div className="seat seat-booked mr-2"></div>
            <span className="text-sm text-gray-400">Booked</span>
          </div>
        </div>

        {/* Screen */}
        <div className="mb-12">
          <div className="bg-gradient-to-b from-gray-700 to-transparent h-2 rounded-t-3xl mx-auto max-w-2xl mb-2"></div>
          <p className="text-center text-gray-500 text-sm">Screen this way</p>
        </div>

        {/* Seat Grid */}
        {error ? (
          <div className="card text-center py-12">
            <p className="text-red-400">{error}</p>
          </div>
        ) : (
          <div className="space-y-3 mb-8">
            {Object.keys(seatMap).sort().map((row) => (
              <div key={row} className="flex items-center justify-center gap-2">
                <span className="text-gray-500 font-semibold w-6 text-center">{row}</span>
                <div className="flex gap-2">
                  {seatMap[row].map((seat) => {
                    const isSelected = selectedSeats.find(s => s.seat_id === seat.seat_id);
                    return (
                      <button
                        key={seat.seat_id}
                        onClick={() => handleSeatClick(seat)}
                        disabled={seat.is_booked}
                        className={`seat ${
                          seat.is_booked
                            ? 'seat-booked'
                            : isSelected
                            ? 'seat-selected'
                            : 'seat-available'
                        }`}
                        title={`${seat.seat_code} - ${seat.is_booked ? 'Booked' : 'Available'}`}
                      >
                        {seat.seat_no}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fixed Bottom Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-secondary border-t border-gray-800 shadow-2xl z-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Selected Seats</p>
                <p className="text-white font-semibold">
                  {selectedSeats.map(s => s.seat_code).join(', ')}
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  {selectedSeats.length} {selectedSeats.length === 1 ? 'seat' : 'seats'}
                </p>
              </div>
              <div className="text-right flex items-center gap-6">
                <div>
                  <p className="text-sm text-gray-400">Total Amount</p>
                  <p className="text-2xl font-bold text-primary">₹{totalAmount}</p>
                </div>
                <button
                  onClick={handleBooking}
                  disabled={booking}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Processing...' : 'Proceed to Pay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelectionPage;