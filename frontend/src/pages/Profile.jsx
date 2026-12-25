import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import {
  Building2,
  Truck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [hasCompany, setHasCompany] = useState(false);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [submittingCompany, setSubmittingCompany] = useState(false);

  const [trucks, setTrucks] = useState([]);
  const [loadingTrucks, setLoadingTrucks] = useState(true);
  const [truckNumber, setTruckNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [truckType, setTruckType] = useState('Open Body');
  const [submittingTruck, setSubmittingTruck] = useState(false);
  const [deletingTruckId, setDeletingTruckId] = useState(null);

  const [toastMessage, setToastMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoadingCompany(true);
    setLoadingTrucks(true);

    try {
      const companyRes = await axios.get('/api/company/me');
      if (companyRes.data.success && companyRes.data.company) {
        const c = companyRes.data.company;
        setCompanyName(c.companyName || '');
        setGstNumber(c.gstNumber || '');
        setAddress(c.address || '');
        setCity(c.city || '');
        setHasCompany(true);
      }
    } catch (err) {
      setHasCompany(false);
    } finally {
      setLoadingCompany(false);
    }

    try {
      const truckRes = await axios.get('/api/trucks');
      if (truckRes.data.success) {
        setTrucks(truckRes.data.trucks || []);
      }
    } catch (err) {
      console.error('Fetch trucks error:', err);
    } finally {
      setLoadingTrucks(false);
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim() || !address.trim() || !city.trim()) {
      setErrorMessage('Company Name, Address, and City are required.');
      return;
    }

    setSubmittingCompany(true);
    setErrorMessage('');

    try {
      let location = null;
      const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        city.trim()
      )}&countrycodes=in&format=json&limit=1`;
      const geoRes = await fetch(geoUrl, {
        headers: { 'User-Agent': 'SafarGo-App/2.4' },
      });
      if (!geoRes.ok) {
        setErrorMessage(`Unable to geocode city "${city.trim()}". Please try again.`);
        setSubmittingCompany(false);
        return;
      }
      const geoData = await geoRes.json();
      if (!geoData || geoData.length === 0) {
        setErrorMessage(`Could not find coordinates for "${city.trim()}". Please enter a valid Indian city.`);
        setSubmittingCompany(false);
        return;
      }
      location = { lat: parseFloat(geoData[0].lat), lng: parseFloat(geoData[0].lon) };

      const payload = { companyName, gstNumber, address, city, location };
      const res = await axios.post('/api/company', payload);

      if (res.data.success) {
        setHasCompany(true);
        showToast('Company profile saved successfully!');
        window.dispatchEvent(new Event('profile-updated'));
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save company profile');
    } finally {
      setSubmittingCompany(false);
    }
  };

  const handleAddTruck = async (e) => {
    e.preventDefault();
    if (!truckNumber.trim() || !capacity) {
      setErrorMessage('Truck Number and Capacity are required.');
      return;
    }

    setSubmittingTruck(true);
    setErrorMessage('');

    try {
      const payload = {
        truckNumber: truckNumber.trim().toUpperCase(),
        capacity: Number(capacity),
        truckType,
      };

      const res = await axios.post('/api/trucks', payload);

      if (res.data.success) {
        setTrucks([...trucks, res.data.truck]);
        setTruckNumber('');
        setCapacity('');
        setTruckType('Open Body');
        showToast('Fleet truck added successfully!');
        window.dispatchEvent(new Event('profile-updated'));
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to add truck vehicle');
    } finally {
      setSubmittingTruck(false);
    }
  };

  const handleDeleteTruck = async (truckId) => {
    if (!window.confirm('Are you sure you want to remove this truck from your fleet?')) return;

    setDeletingTruckId(truckId);
    try {
      const res = await axios.delete(`/api/trucks/${truckId}`);
      if (res.data.success) {
        setTrucks(trucks.filter((t) => t._id !== truckId));
        showToast('Truck vehicle removed.');
        window.dispatchEvent(new Event('profile-updated'));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete truck');
    } finally {
      setDeletingTruckId(null);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const isProfileComplete = hasCompany && trucks.length > 0;

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6">
          
          {/* Glass Header */}
          <div className="sg-glass-heading p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="relative z-10">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Building2 className="w-6 h-6 text-amber-400" />
                <span className="sg-glass-title">Fleet & Company Setup</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Complete your transport firm KYC and fleet registration to unlock AI backhaul matching.
              </p>
            </div>

            <div className="relative z-10">
              {isProfileComplete ? (
                <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-500/30">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Fleet Profile</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-400 px-3.5 py-1.5 rounded-full text-xs font-bold border border-amber-500/30">
                  <AlertCircle className="w-4 h-4" />
                  <span>Setup Incomplete</span>
                </span>
              )}
            </div>
          </div>

          {toastMessage && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toastMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start gap-2 text-red-400 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Column: Company Profile */}
            <div className="sg-card p-6 space-y-5">
              <h3 className="sg-glass-subhead text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-400" />
                <span className="sg-glass-title">Transport Firm Details</span>
              </h3>

              {loadingCompany ? (
                <div className="py-8 flex justify-center text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
                  <span>Loading company profile...</span>
                </div>
              ) : (
                <form onSubmit={handleCompanySubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Choudhary Roadlines Pvt Ltd"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="sg-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      GST Number <span className="lowercase text-slate-500">(optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 08AAAAA0000A1Z5"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      className="sg-input uppercase"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        City / Base Hub *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Jaipur"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="sg-input"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Registered Address *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Plot 14, Transport Nagar"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="sg-input"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingCompany}
                      className="sg-btn-amber flex items-center gap-1.5"
                    >
                      {submittingCompany ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>Save Company Details</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Fleet Management */}
            <div className="sg-card p-6 space-y-5">
              <h3 className="sg-glass-subhead text-base font-bold text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-400" />
                <span className="sg-glass-title">Fleet Vehicle Management ({trucks.length})</span>
              </h3>

              {/* Add Truck Form */}
              <form onSubmit={handleAddTruck} className="sg-card-inset p-4 space-y-3.5">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  Add New Truck to Fleet
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Truck Reg No.
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="RJ37SJ2286"
                      value={truckNumber}
                      onChange={(e) => setTruckNumber(e.target.value)}
                      className="sg-input uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Capacity (Tons)
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="20"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      className="sg-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                      Body Type
                    </label>
                    <select
                      value={truckType}
                      onChange={(e) => setTruckType(e.target.value)}
                      className="sg-input"
                    >
                      <option value="Open Body">Open Body</option>
                      <option value="Closed Container">Closed Container</option>
                      <option value="Trailer">Trailer</option>
                      <option value="Refrigerated">Refrigerated</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingTruck}
                  className="sg-btn-emerald w-full flex items-center justify-center gap-1.5"
                >
                  {submittingTruck ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>Add Truck Vehicle</span>
                </button>
              </form>

              {/* Fleet List */}
              {loadingTrucks ? (
                <div className="py-6 flex justify-center text-slate-400 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
                  <span>Loading fleet...</span>
                </div>
              ) : trucks.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No trucks added yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {trucks.map((t) => (
                    <div
                      key={t._id}
                      className="p-3.5 rounded-xl bg-[#0B101B] border border-[#1E273B] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                          <Truck className="w-4 h-4" />
                        </div>
                        <div>
                          <strong className="text-white font-extrabold block">{t.truckNumber}</strong>
                          <span className="text-[11px] text-slate-400">
                            {t.capacity} Tons • {t.truckType}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteTruck(t._id)}
                        disabled={deletingTruckId === t._id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        {deletingTruckId === t._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
