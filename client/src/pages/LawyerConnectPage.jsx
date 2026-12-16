import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  MapPin,
  Star,
  Calendar,
  Languages,
  CheckCircle2,
  X,
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function LawyerConnectPage({ onOpenAuth }) {
  const { user } = useAuth();
  const [lawyers, setLawyers] = useState([]);
  const [cities, setCities] = useState(['All']);
  const [specialties, setSpecialties] = useState(['All']);
  const [cityFilter, setCityFilter] = useState('All');
  const [specFilter, setSpecFilter] = useState('All');
  const [bookings, setBookings] = useState([]);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [slot, setSlot] = useState('');
  const [issueSummary, setIssueSummary] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');

  useEffect(() => {
    loadLawyers();
  }, [cityFilter, specFilter]);

  useEffect(() => {
    if (user) loadBookings();
    else setBookings([]);
  }, [user]);

  async function loadLawyers() {
    const params = new URLSearchParams({ city: cityFilter, specialty: specFilter });
    const data = await apiRequest(`/lawyers?${params.toString()}`);
    setLawyers(data.lawyers || []);
    if (data.cities) setCities(data.cities);
    if (data.specialties) setSpecialties(data.specialties);
  }

  async function loadBookings() {
    try {
      const data = await apiRequest('/lawyers/bookings');
      setBookings(data.bookings || []);
    } catch {
      setBookings([]);
    }
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    try {
      await apiRequest('/lawyers/bookings', {
        method: 'POST',
        body: JSON.stringify({
          lawyerId: selectedLawyer.id,
          preferredSlot: slot || selectedLawyer.nextAvailable,
          issueSummary,
        }),
      });
      setBookingMsg(`Consultation confirmed with ${selectedLawyer.name}!`);
      setSelectedLawyer(null);
      setIssueSummary('');
      await loadBookings();
      setTimeout(() => setBookingMsg(''), 4000);
    } catch (err) {
      setBookingMsg(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-[#132238]">Lawyer Connect</h1>
            <p className="text-sm text-slate-600 mt-1">
              Find Bar Council–verified advocates by city and legal specialty, and book transparent consultations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  City: {c}
                </option>
              ))}
            </select>
            <select
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              {specialties.map((s) => (
                <option key={s} value={s}>
                  Specialty: {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {bookingMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {bookingMsg}
          </div>
        )}
      </div>

      {bookings.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-semibold text-[#132238]">Your Scheduled Consultations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="rounded-xl border border-slate-200 bg-[#F8F6F1] p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#132238]">{b.lawyerName}</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                    {b.status}
                  </span>
                </div>
                <div className="text-slate-600">
                  {b.specialty} • {b.city} • Slot: <strong>{b.preferredSlot}</strong>
                </div>
                <p className="text-slate-500 truncate">{b.issueSummary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {lawyers.map((lawyer) => (
          <div
            key={lawyer.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-base text-[#132238] flex items-center gap-1.5">
                    {lawyer.name}
                    <BadgeCheck className="h-4 w-4 text-sky-600 shrink-0" title="Bar Council Verified" />
                  </h3>
                  <div className="text-[11px] font-mono text-slate-500">
                    Bar ID: {lawyer.barCouncilId}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  {lawyer.rating}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-[#132238]/5 px-2.5 py-0.5 font-semibold text-[#132238]">
                  {lawyer.specialty}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#C26D1F]" />
                  {lawyer.city} • {lawyer.experienceYears} yrs
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{lawyer.bio}</p>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Languages className="h-3.5 w-3.5 text-slate-400" />
                {lawyer.languages.join(', ')}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#132238]">₹{lawyer.consultationFee}</div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {lawyer.nextAvailable}
                </div>
              </div>
              <button
                onClick={() => {
                  if (!user) {
                    onOpenAuth();
                    return;
                  }
                  setSelectedLawyer(lawyer);
                  setSlot(lawyer.nextAvailable);
                }}
                className="rounded-xl bg-[#132238] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1e3556] transition cursor-pointer"
              >
                Book Slot
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {selectedLawyer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 bg-[#132238] text-white">
              <h3 className="font-semibold text-sm">Book Consultation — {selectedLawyer.name}</h3>
              <button onClick={() => setSelectedLawyer(null)} className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleBook} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Preferred Slot
                </label>
                <input
                  type="text"
                  required
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Brief Issue Summary (Confidential)
                </label>
                <textarea
                  rows={3}
                  required
                  value={issueSummary}
                  onChange={(e) => setIssueSummary(e.target.value)}
                  placeholder="Describe your dispute or questions briefly..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#C26D1F] py-2.5 text-sm font-semibold text-white hover:bg-[#a95c17] cursor-pointer"
              >
                Confirm Booking (₹{selectedLawyer.consultationFee})
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
