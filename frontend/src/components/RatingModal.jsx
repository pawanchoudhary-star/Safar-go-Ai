import React, { useState } from 'react';
import axios from 'axios';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { X, Star, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const RatingModal = ({ match, isOpen, onClose, onRatingSubmitted }) => {
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useLockBodyScroll(isOpen && !!match);

  if (!isOpen || !match) return null;

  const toUserId = match.matchedTrip?.ownerId;
  const partnerName = match.matchedTrip?.ownerName || 'Transport Partner';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!toUserId || !match.matchId) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post('/api/ratings', {
        matchId: match.matchId,
        toUserId,
        stars,
        comment,
      });

      if (res.data.success) {
        setSuccess('Rating submitted successfully!');
        if (onRatingSubmitted) onRatingSubmitted();
        setTimeout(() => {
          onClose();
          setSuccess('');
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#101624] border border-[#243049] rounded-2xl shadow-2xl p-6 space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#1E273B] pb-3">
          <h3 className="text-base font-bold text-white">Rate Transport Partner</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{success}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <p className="text-xs text-slate-300">
              How was your backhaul experience with <strong className="text-amber-400">{partnerName}</strong>?
            </p>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((starNum) => {
                const isFilled = (hoverStars || stars) >= starNum;
                return (
                  <button
                    key={starNum}
                    type="button"
                    onClick={() => setStars(starNum)}
                    onMouseEnter={() => setHoverStars(starNum)}
                    onMouseLeave={() => setHoverStars(0)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        isFilled
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600 fill-slate-800'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Feedback Comment <span className="lowercase text-slate-500">(optional)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Share details about route timeliness, communication, and vehicle condition..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="sg-input resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="sg-btn-ghost">
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="sg-btn-amber flex items-center gap-1.5"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Rating</span>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default RatingModal;
