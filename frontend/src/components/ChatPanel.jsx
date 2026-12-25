import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import {
  X,
  Send,
  Loader2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Check,
} from 'lucide-react';

const QUICK_REPLIES = [
  'Vehicle ready for dispatch',
  'Confirm ₹18,000 base quote',
  'Share loading point & time',
  'Please confirm booking slot',
];

const ChatPanel = ({ match, isOpen, onClose, onMatchUpdated }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // Confirmation modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState('');

  const messagesEndRef = useRef(null);

  useLockBodyScroll(isOpen && !!match);

  useEffect(() => {
    if (isOpen && match?.matchId) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen, match?.matchId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`/api/messages/${match.matchId}`);
      if (res.data.success) {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error('Fetch messages error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessageText = async (text) => {
    const clean = text.trim();
    if (!clean || sending) return;

    setSending(true);
    setError('');

    try {
      const res = await axios.post(`/api/messages/${match.matchId}`, { text: clean });
      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setInputText('');
        if (onMatchUpdated) onMatchUpdated();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    await sendMessageText(inputText);
  };

  const handleConfirmBooking = async () => {
    setConfirming(true);
    setError('');
    try {
      const res = await axios.patch(`/api/matches/${match.matchId}/confirm`);
      if (res.data.success) {
        setConfirmSuccess(res.data.message);
        if (onMatchUpdated) onMatchUpdated();
        setTimeout(() => {
          setShowConfirmModal(false);
          setConfirmSuccess('');
        }, 1800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm booking.');
    } finally {
      setConfirming(false);
    }
  };

  if (!isOpen || !match) return null;

  const matchedOwnerName = match.matchedTrip?.ownerName || 'Truck Owner';
  const matchedCompanyName = match.matchedTrip?.companyName || 'Transport Firm';
  const hasDiscount = (match.matchedTrip?.preBookingDiscount || 0) > 0;
  const statusLabel = (match.status || 'pending').toUpperCase();

  const formatMessageTime = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#0A0E17] border-l border-[#1E273B] h-full shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1E273B] flex items-center justify-between bg-[#101624]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#182032] border border-[#2A3650] text-amber-400 flex items-center justify-center font-extrabold text-sm">
              {matchedCompanyName[0].toUpperCase()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>{matchedCompanyName}</span>
                <ShieldCheck className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-emerald-400 font-medium">
                {match.myTrip?.fromCity} → {match.myTrip?.toCity} • {match.matchScore}% Match
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141B2D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status & Confirm Bar */}
        <div className="px-5 py-3 bg-[#0E131F] border-b border-[#1E273B] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Status:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold tracking-wider">
              {statusLabel}
            </span>
          </div>

          {match.status !== 'confirmed' ? (
            <button
              onClick={() => setShowConfirmModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#080C14] text-xs font-extrabold flex items-center gap-1.5 transition-colors shadow-emerald-glow"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm Booking</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">
              <Check className="w-3.5 h-3.5" />
              <span>Booking Confirmed</span>
            </span>
          )}
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#080C14]">
          {loading ? (
            <div className="py-16 flex justify-center items-center text-slate-400 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
              <span>Loading messages...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-2">
              <p>No messages yet — send a quick message to coordinate backhaul dispatch!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = String(msg.senderId?._id || msg.senderId) === String(user?._id || user?.id);
              return (
                <div
                  key={msg._id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-slate-500 mb-1 px-1">
                    {isMe ? 'You' : matchedCompanyName}
                  </span>
                  <div
                    className={`max-w-[82%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? 'bg-amber-500 text-[#080C14] font-semibold rounded-br-sm shadow-amber-glow'
                        : 'bg-[#182032] border border-[#243049] text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span
                      className={`text-[10px] block mt-1.5 text-right ${
                        isMe ? 'text-[#080C14]/70 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Chips */}
        <div className="px-4 py-2 bg-[#0B101B] border-t border-[#1E273B] flex items-center gap-1.5 overflow-x-auto">
          {QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              onClick={() => sendMessageText(qr)}
              className="px-2.5 py-1 rounded-lg bg-[#141B2D] hover:bg-[#1C253D] border border-[#243049] text-[10px] font-semibold text-slate-300 whitespace-nowrap transition-colors"
            >
              {qr}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-[#1E273B] bg-[#101624] flex items-center gap-2.5">
          <input
            type="text"
            placeholder="Message dispatch partner..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="sg-input flex-1"
          />

          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#080C14] disabled:opacity-50 transition-colors shadow-amber-glow"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        {/* Confirm Booking Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-[#101624] border border-[#243049] rounded-2xl shadow-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Confirm Backhaul Booking</h3>

              {confirmSuccess ? (
                <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{confirmSuccess}</span>
                </div>
              ) : (
                <>
                  <div className="sg-card-inset p-4 space-y-2 text-xs text-slate-200">
                    <p className="font-bold text-amber-400">Route Summary</p>
                    <p className="font-semibold">
                      {match.myTrip?.fromCity} → {match.myTrip?.toCity}
                    </p>
                    <p className="text-slate-400">
                      Partner: {matchedOwnerName} ({matchedCompanyName})
                    </p>

                    {hasDiscount && (
                      <div className="pt-2 border-t border-[#1E273B] flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Pre-booking discount: {match.matchedTrip.preBookingDiscount}% applied ✓
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-400">
                    Both transport partners must click confirm to lock in the return load slot.
                  </p>

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowConfirmModal(false)}
                      className="sg-btn-ghost"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmBooking}
                      disabled={confirming}
                      className="sg-btn-emerald"
                    >
                      {confirming ? 'Confirming...' : 'Confirm Booking'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ChatPanel;
