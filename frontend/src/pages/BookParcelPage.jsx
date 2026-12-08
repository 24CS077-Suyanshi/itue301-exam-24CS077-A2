import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const res = await apiRequest('/hubs');
        if (!ignore) {
          const list = res.data || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational) || list[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load origin hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    Number.isFinite(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });

      setBookedTrackingId(res.data.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Select an operational origin hub, enter shipment details, and confirm your booking.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {bookedTrackingId && (
          <div className="alert alert-success">
            Parcel booked successfully! Your Tracking ID is{' '}
            <strong>{bookedTrackingId}</strong>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Origin Hub</span>
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading && <option value="">Loading hubs…</option>}
              {!hubsLoading && hubs.length === 0 && (
                <option value="">No hubs available</option>
              )}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode}){' '}
                  {hub.isOperational ? '' : '[Non-Operational]'}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Destination City</span>
            <input
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </label>

          <label className="form-field">
            <span>Weight (kg)</span>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>

          <label className="form-field">
            <span>Service Type</span>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </label>

          <div className="estimate-banner">
            Estimated charge: <strong>₹{estimatedCharge}</strong>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking parcel…' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}
