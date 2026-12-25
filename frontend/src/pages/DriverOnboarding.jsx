import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';

const DriverOnboarding = () => {
  const { user, switchRole, refreshUser } = useAuth();

  const [licenseNumber, setLicenseNumber] = useState('RJ1420220098765');
  const [licenseType, setLicenseType] = useState('Heavy Commercial Vehicle (HCV)');
  const [experience, setExperience] = useState('8 Years');
  const [emergencyContact, setEmergencyContact] = useState('+91 98765 00000');
  const [assignedTruckNumber, setAssignedTruckNumber] = useState('RJ37SJ2286');

  const [assignedTruck, setAssignedTruck] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  useEffect(() => {
    const fetchDriverData = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/drivers/profile');
        if (res.data.success) {
          const dp = res.data.driverProfile || {};
          if (dp.licenseNumber) setLicenseNumber(dp.licenseNumber);
          if (dp.licenseType) setLicenseType(dp.licenseType);
          if (dp.experience) setExperience(dp.experience);
          if (dp.emergencyContact) setEmergencyContact(dp.emergencyContact);
          if (dp.assignedTruckNumber) setAssignedTruckNumber(dp.assignedTruckNumber);
          else if (res.data.assignedTruck?.truckNumber) {
            setAssignedTruckNumber(res.data.assignedTruck.truckNumber);
          }
          setAssignedTruck(res.data.assignedTruck || null);
          setCompany(res.data.company || null);
        }
      } catch (err) {
        console.error('Fetch driver profile error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDriverData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await axios.put('/api/drivers/profile', {
        licenseNumber,
        licenseType,
        experience,
        emergencyContact,
        assignedTruckNumber,
      });
      if (res.data.success) {
        await refreshUser();
        setToast('Driver profile & vehicle association saved!');
        setTimeout(() => setToast(''), 3500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save driver profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080C14] flex flex-col font-sans text-slate-100 antialiased">
      <Navbar />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <Sidebar />

        <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6">
          
          {/* Top Bar Glass Heading */}
          <div className="sg-glass-heading p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative z-10 space-y-1.5">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Dashboard</span>
              </Link>

              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  <span className="sg-glass-title">Driver Onboarding & Setup</span>
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-extrabold uppercase tracking-wider">
                  {(user?.role || 'driver').toUpperCase()}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                Manage your driving license details and assigned vehicle association.
              </p>
            </div>

            {/* Account Role Switcher Box */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="px-4 py-2.5 rounded-xl bg-[#101624] border border-[#1E273B] hover:border-amber-500/40 text-left transition-colors"
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Account Role
                </span>
                <span className="text-xs font-bold text-amber-400 flex items-center gap-2 mt-0.5">
                  <span>Switch Role</span>
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </span>
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-[#101624] border border-[#243049] shadow-2xl py-1.5 z-30">
                  {[
                    { id: 'owner', label: 'Fleet Owner' },
                    { id: 'shipper', label: 'Goods Shipper' },
                    { id: 'driver', label: 'Fleet Driver' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={async () => {
                        await switchRole(r.id);
                        setRoleMenuOpen(false);
                        setToast(`Switched account role to ${r.label}`);
                        setTimeout(() => setToast(''), 3000);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between ${
                        user?.role === r.id
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'text-slate-300 hover:bg-[#141B2D]'
                      }`}
                    >
                      <span>{r.label}</span>
                      {user?.role === r.id && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {toast && (
            <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-red-400 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Main Driver Profile Card */}
          <div className="sg-card p-6 sm:p-7 space-y-6">
            <div className="sg-glass-subhead flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold">
                  <span className="sg-glass-title">Driver Profile & Vehicle Association</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Specify your driving license and associate your assigned truck.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="py-10 flex items-center justify-center text-xs text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-amber-400 mr-2" />
                Loading driver profile...
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                
                {/* Driving License Details */}
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">
                    Driving License Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Driving License Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={licenseNumber}
                        onChange={(e) => setLicenseNumber(e.target.value)}
                        className="sg-input font-semibold uppercase"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        License Type *
                      </label>
                      <select
                        value={licenseType}
                        onChange={(e) => setLicenseType(e.target.value)}
                        className="sg-input"
                      >
                        <option value="Heavy Commercial Vehicle (HCV)">Heavy Commercial Vehicle (HCV)</option>
                        <option value="Light Commercial Vehicle (LCV)">Light Commercial Vehicle (LCV)</option>
                        <option value="Multi-Axle / Trailer Endorsement">Multi-Axle / Trailer Endorsement</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Driving Experience *
                      </label>
                      <input
                        type="text"
                        required
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className="sg-input"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Emergency Contact *
                      </label>
                      <input
                        type="text"
                        required
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        className="sg-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Vehicle Association */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">
                    Which Vehicle Do You Drive?
                  </h3>

                  <div className="sg-card-inset p-5 space-y-4 border-[#243049]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-amber-400">
                          Assigned Truck: {assignedTruck?.truckNumber || assignedTruckNumber}
                        </span>
                      </div>

                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider self-start sm:self-auto">
                        Verified
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400">Owner: </span>
                        <strong className="text-white">{user?.name || 'Pawan Choudhary'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Company: </span>
                        <strong className="text-white">{company?.companyName || 'ABC Logistics'}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Capacity: </span>
                        <strong className="text-white">{assignedTruck?.capacity || 20} TON</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Body: </span>
                        <strong className="text-white">{assignedTruck?.truckType || 'Open Body'}</strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#1E273B]">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Update Assigned Vehicle Reg No.
                      </label>
                      <input
                        type="text"
                        value={assignedTruckNumber}
                        onChange={(e) => setAssignedTruckNumber(e.target.value)}
                        placeholder="RJ37SJ2286"
                        className="sg-input max-w-xs uppercase font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="sg-btn-amber flex items-center gap-2 px-6 py-3"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Profile...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Save Driver Profile</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}
          </div>

        </main>
      </div>
    </div>
  );
};

export default DriverOnboarding;
