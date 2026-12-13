import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import api from '../services/api';

export default function MessDemandView({ currentUser }) {
  const [mealType, setMealType] = useState('Dinner');
  const [dayOfWeek, setDayOfWeek] = useState('Tuesday');
  const [isExamPeriod, setIsExamPeriod] = useState(false);

  const [prediction, setPrediction] = useState(null);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('Weekend home visit');
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);

  useEffect(() => {
    fetchPrediction();
    fetchHistory();
  }, [mealType, dayOfWeek, isExamPeriod]);

  const fetchPrediction = async () => {
    try {
      const res = await api.get(
        `/mess/predict?mealType=${mealType}&dayOfWeek=${dayOfWeek}&isExamPeriod=${isExamPeriod}`
      );
      setPrediction(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/mess/history');
      setHistoryLogs(res.data.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd) {
      alert('Select leave start and end dates');
      return;
    }
    setLeaveSubmitting(true);
    try {
      await api.post('/mess/leave', {
        startDate: leaveStart,
        endDate: leaveEnd,
        reason: leaveReason,
        skipMeals: true
      });
      alert('Leave notice recorded. Mess headcount updated.');
      setLeaveStart('');
      setLeaveEnd('');
      fetchPrediction();
    } catch (err) {
      alert('Failed to submit leave');
    } finally {
      setLeaveSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
          Mess Demand Forecast
        </h1>
        <p className="text-sm text-[#a1a1a6] mt-1">
          Meal headcount forecast based on day of week, approved student leaves, and exam turnout.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#141518] p-1 rounded-lg border border-[#ededed]/[0.08]">
          {['Breakfast', 'Lunch', 'Dinner'].map((m) => (
            <button
              key={m}
              onClick={() => setMealType(m)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                mealType === m
                  ? 'bg-[#22252a] text-[#ededed]'
                  : 'text-[#7e8088] hover:text-[#ededed]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1 sm:pb-0">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
            (d) => (
              <button
                key={d}
                onClick={() => setDayOfWeek(d)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  dayOfWeek === d
                    ? 'bg-[#22252a] text-[#e5a93c] border border-[#ededed]/[0.12]'
                    : 'bg-[#141518] text-[#7e8088] hover:text-[#ededed] border border-[#ededed]/[0.08]'
                }`}
              >
                {d.slice(0, 3)}
              </button>
            )
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-[#a1a1a6] cursor-pointer bg-[#141518] px-3 py-1.5 rounded-lg border border-[#ededed]/[0.08]">
          <input
            type="checkbox"
            checked={isExamPeriod}
            onChange={(e) => setIsExamPeriod(e.target.checked)}
            className="rounded accent-[#d99b26] cursor-pointer"
          />
          <span className="tabular-nums">Exam period (+5% turnout)</span>
        </label>
      </div>

      {/* Stat Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">Expected attendance</span>
            <span className="font-mono text-[#7e8088]">Forecast</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#ededed] tabular-nums">
              {prediction?.expected_attendance || 420}
            </span>
            <span className="text-xs text-[#7e8088]">meals</span>
          </div>
          <p className="mt-2 text-xs text-[#7e8088] font-mono tabular-nums">
            Range {prediction?.confidence_interval?.lower || 406}–
            {prediction?.confidence_interval?.upper || 434} diners
          </p>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#a1a1a6]">Previous average</span>
            <span className="font-mono text-[#7e8088]">7d baseline</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#a1a1a6] tabular-nums">
              {prediction?.previous_average || 465}
            </span>
            <span className="text-xs text-[#7e8088]">meals</span>
          </div>
          <p className="mt-2 text-xs text-[#7e8088]">Unadjusted kitchen preparation count</p>
        </div>

        <div className="bg-[#191b1f] border border-[#d99b26]/30 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#ededed] font-medium">Recommended prep</span>
            <span className="font-mono text-[#e5a93c] tabular-nums">+2.5% buffer</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#e5a93c] tabular-nums">
              {prediction?.recommended_preparation || 430}
            </span>
            <span className="text-xs text-[#a1a1a6]">meals</span>
          </div>
          <p className="mt-2 text-xs text-[#4cc38a] tabular-nums">
            Saves ~{prediction?.estimated_waste_reduction_kg || 12.3} kg waste & ₹2,275/meal
          </p>
        </div>
      </div>

      {/* Main Chart + Leave Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-medium text-[#ededed]">
                Attendance vs recommended prep
              </h2>
              <p className="text-xs text-[#7e8088] mt-0.5">21-day kitchen demand history</p>
            </div>
            <span className="text-xs text-[#7e8088] font-mono">
              {prediction?.source || 'Model'}
            </span>
          </div>

          <div className="h-72 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center text-xs text-[#7e8088]">
                Loading demand history
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyLogs}>
                  <defs>
                    <linearGradient id="colorPrep" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d99b26" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#d99b26" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a1a1a6" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#a1a1a6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,237,237,0.06)" />
                  <XAxis
                    dataKey="date"
                    stroke="#7e8088"
                    tick={{ fontSize: 11, fill: '#7e8088', fontFamily: 'IBM Plex Mono' }}
                  />
                  <YAxis
                    stroke="#7e8088"
                    domain={[300, 500]}
                    tick={{ fontSize: 11, fill: '#7e8088', fontFamily: 'IBM Plex Mono' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#191b1f',
                      borderColor: 'rgba(237,237,237,0.12)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#ededed'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: '#a1a1a6' }} />
                  <Area
                    type="monotone"
                    dataKey="actualTurnout"
                    stroke="#a1a1a6"
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill="url(#colorActual)"
                    name="Actual attendance"
                  />
                  <Area
                    type="monotone"
                    dataKey="recommendedPrep"
                    stroke="#d99b26"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorPrep)"
                    name="Recommended prep"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-medium text-[#ededed]">Meal opt-out & leave</h2>
            <p className="text-xs text-[#7e8088] mt-1 mb-4">
              Submit leave dates to deduct your meals from kitchen preparation.
            </p>

            <form onSubmit={handleLeaveSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#a1a1a6] mb-1">Start date</label>
                <input
                  type="date"
                  value={leaveStart}
                  onChange={(e) => setLeaveStart(e.target.value)}
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-[#ededed] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a1a1a6] mb-1">End date</label>
                <input
                  type="date"
                  value={leaveEnd}
                  onChange={(e) => setLeaveEnd(e.target.value)}
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-[#ededed] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#a1a1a6] mb-1">Reason</label>
                <input
                  type="text"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Weekend visit, academic trip"
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-lg bg-[#141518] border border-[#ededed]/[0.08] text-xs text-[#a1a1a6] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
                <span>Kitchen headcount updates on submission</span>
              </div>

              <button
                type="submit"
                disabled={leaveSubmitting}
                className="w-full h-9 bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#141518] font-medium text-xs rounded-lg transition-colors duration-150 cursor-pointer"
              >
                {leaveSubmitting ? 'Submitting' : 'Submit leave notice'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
