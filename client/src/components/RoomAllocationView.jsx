import React, { useState, useEffect } from 'react';
import {
  Users,
  BedDouble,
  Search,
  UserMinus,
  Check,
  Clock,
  UserPlus,
  ArrowRight,
  X,
  CheckCircle2,
  FileText,
  Info
} from 'lucide-react';
import api from '../services/api';

export default function RoomAllocationView({ currentUser, onSwitchRole }) {
  const isWarden = currentUser?.role === 'ADMIN' || currentUser?.role === 'WARDEN';

  const [activeTab, setActiveTab] = useState('vacant');

  const [allVacantRooms, setAllVacantRooms] = useState([]);
  const [loadingVacant, setLoadingVacant] = useState(false);
  const [allocatedStudents, setAllocatedStudents] = useState([]);
  const [loadingAllocated, setLoadingAllocated] = useState(false);
  const [adminQueue, setAdminQueue] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(false);

  const [vacantSearch, setVacantSearch] = useState('');
  const [vacantBlockFilter, setVacantBlockFilter] = useState('ALL');
  const [vacantTypeFilter, setVacantTypeFilter] = useState('ALL');

  const [searchTerm, setSearchTerm] = useState('');
  const [residentBlockFilter, setResidentBlockFilter] = useState('ALL');

  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [modalMode, setModalMode] = useState('NEW_STUDENT');
  const [modalRoomId, setModalRoomId] = useState('');
  const [modalStudentId, setModalStudentId] = useState('');
  const [allocating, setAllocating] = useState(false);

  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    rollNumber: '',
    phone: '',
    studySchedule: 'FLEXIBLE',
    sleepTime: '23:30',
    cleanlinessLevel: 4,
    noiseTolerance: 'MODERATE',
    acPreference: true
  });

  const [myAllocation, setMyAllocation] = useState(null);
  const [loadingMyAlloc, setLoadingMyAlloc] = useState(true);

  const [preferences, setPreferences] = useState({
    studySchedule: 'NIGHT_OWL',
    sleepTime: '01:30',
    cleanlinessLevel: 4,
    noiseTolerance: 'MODERATE',
    acPreference: true,
    preferredFloor: 1
  });

  useEffect(() => {
    if (isWarden) {
      fetchVacantRooms();
      fetchAdminQueue();
      fetchAllocatedStudents();
    } else {
      fetchMyAllocation();
    }
  }, [isWarden, residentBlockFilter]);

  const fetchVacantRooms = async () => {
    setLoadingVacant(true);
    try {
      const res = await api.get('/rooms?availableOnly=true');
      setAllVacantRooms(res.data.rooms || []);
    } catch (err) {
      console.error('Error fetching vacant rooms:', err);
    } finally {
      setLoadingVacant(false);
    }
  };

  const fetchAllocatedStudents = async () => {
    setLoadingAllocated(true);
    try {
      const url =
        residentBlockFilter === 'ALL'
          ? `/rooms/allocated-students?search=${encodeURIComponent(searchTerm)}`
          : `/rooms/allocated-students?block=${encodeURIComponent(
              residentBlockFilter
            )}&search=${encodeURIComponent(searchTerm)}`;
      const res = await api.get(url);
      setAllocatedStudents(res.data.students || []);
    } catch (err) {
      console.error('Error fetching allocated students:', err);
    } finally {
      setLoadingAllocated(false);
    }
  };

  const fetchAdminQueue = async () => {
    setLoadingQueue(true);
    try {
      const res = await api.get('/rooms/admin-queue');
      setAdminQueue(res.data.queue || []);
    } catch (err) {
      console.error('Error fetching admin queue:', err);
    } finally {
      setLoadingQueue(false);
    }
  };

  const fetchMyAllocation = async () => {
    setLoadingMyAlloc(true);
    try {
      const res = await api.get('/rooms/my-allocation');
      setMyAllocation(res.data);
      if (res.data.preference) {
        setPreferences({
          studySchedule: res.data.preference.studySchedule || 'FLEXIBLE',
          sleepTime: res.data.preference.sleepTime || '23:00',
          cleanlinessLevel: res.data.preference.cleanlinessLevel || 4,
          noiseTolerance: res.data.preference.noiseTolerance || 'MODERATE',
          acPreference: Boolean(res.data.preference.acPreference),
          preferredFloor: res.data.preference.preferredFloor || 1
        });
      }
    } catch (err) {
      console.error('Error fetching my allocation:', err);
    } finally {
      setLoadingMyAlloc(false);
    }
  };

  const handleQueueAllocate = async (studentId, roomId, studentName, roomNumber) => {
    try {
      await api.post('/rooms/allocate', { studentId, roomId });
      fetchAdminQueue();
      fetchAllocatedStudents();
      fetchVacantRooms();
      alert(`Allocated ${studentName} to Room ${roomNumber}.`);
    } catch (err) {
      alert(err.response?.data?.error || 'Allocation failed');
    }
  };

  const handleOpenAllocateForRoom = (room) => {
    setModalRoomId(room.id);
    if (adminQueue.length > 0) {
      setModalStudentId(adminQueue[0].student.id);
    }
    setNewStudent((prev) => ({
      ...prev,
      acPreference: room.type.includes('AC')
    }));
    setShowAllocateModal(true);
  };

  const handleSubmitAllocation = async (e) => {
    e.preventDefault();
    if (!modalRoomId) {
      alert('Select a vacant room to allocate.');
      return;
    }

    setAllocating(true);
    try {
      let payload;
      if (modalMode === 'NEW_STUDENT') {
        if (!newStudent.name.trim() || !newStudent.email.trim()) {
          alert('Enter the student name and email address.');
          setAllocating(false);
          return;
        }
        payload = {
          roomId: modalRoomId,
          studentData: {
            ...newStudent,
            cleanlinessLevel: parseInt(newStudent.cleanlinessLevel, 10)
          }
        };
      } else {
        if (!modalStudentId) {
          alert('Select a student from the waiting list.');
          setAllocating(false);
          return;
        }
        payload = {
          roomId: modalRoomId,
          studentId: modalStudentId
        };
      }

      const res = await api.post('/rooms/allocate', payload);
      setShowAllocateModal(false);
      setNewStudent({
        name: '',
        email: '',
        rollNumber: '',
        phone: '',
        studySchedule: 'FLEXIBLE',
        sleepTime: '23:30',
        cleanlinessLevel: 4,
        noiseTolerance: 'MODERATE',
        acPreference: true
      });

      fetchVacantRooms();
      fetchAdminQueue();
      fetchAllocatedStudents();

      alert(res.data.message || 'Room allocated');
    } catch (err) {
      alert(err.response?.data?.error || 'Allocation failed');
    } finally {
      setAllocating(false);
    }
  };

  const handleDeallocate = async (studentId, studentName, roomNumber) => {
    if (
      !window.confirm(
        `Vacate ${studentName} from Room ${roomNumber}? This will reopen the bed for allocation.`
      )
    ) {
      return;
    }

    try {
      await api.post('/rooms/deallocate', { studentId });
      fetchAllocatedStudents();
      fetchAdminQueue();
      fetchVacantRooms();
    } catch (err) {
      alert(err.response?.data?.error || 'De-allocation failed');
    }
  };

  const filteredVacantRooms = allVacantRooms.filter((r) => {
    if (vacantBlockFilter !== 'ALL' && r.block !== vacantBlockFilter) return false;
    if (vacantTypeFilter === 'AC' && !r.type.includes('AC')) return false;
    if (vacantTypeFilter === 'NON_AC' && r.type.includes('AC')) return false;
    if (vacantSearch) {
      const q = vacantSearch.toLowerCase();
      const matchRoom = r.roomNumber.toLowerCase().includes(q);
      const matchBlock = r.block.toLowerCase().includes(q);
      const matchType = r.type.toLowerCase().includes(q);
      if (!matchRoom && !matchBlock && !matchType) return false;
    }
    return true;
  });

  const totalVacantBeds = allVacantRooms.reduce((sum, r) => sum + (r.capacity - r.occupancy), 0);
  const selectedModalRoom = allVacantRooms.find((r) => r.id === parseInt(modalRoomId, 10));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {isWarden ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#191b1f] border border-[#ededed]/[0.08] p-6 rounded-2xl">
            <div>
              <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
                Room Allocation
              </h1>
              <p className="text-sm text-[#a1a1a6] mt-1">
                Explore vacant beds, assign residents directly, or match queued students.
              </p>
            </div>

            <button
              onClick={() => {
                if (allVacantRooms.length > 0 && !modalRoomId) {
                  setModalRoomId(allVacantRooms[0].id);
                }
                setShowAllocateModal(true);
              }}
              className="h-9 px-4 bg-[#ededed] hover:bg-white text-[#141518] font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <UserPlus className="w-4 h-4" strokeWidth={1.5} />
              <span>Allocate room</span>
            </button>
          </div>

          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-4 rounded-xl">
              <span className="text-xs text-[#a1a1a6]">Vacant rooms</span>
              <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">
                {allVacantRooms.length}
              </p>
            </div>
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-4 rounded-xl">
              <span className="text-xs text-[#a1a1a6]">Available beds</span>
              <p className="text-2xl font-medium text-[#4cc38a] mt-1 tabular-nums">
                {totalVacantBeds}
              </p>
            </div>
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-4 rounded-xl">
              <span className="text-xs text-[#a1a1a6]">Waiting list</span>
              <p className="text-2xl font-medium text-[#e5a93c] mt-1 tabular-nums">
                {adminQueue.length}
              </p>
            </div>
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-4 rounded-xl">
              <span className="text-xs text-[#a1a1a6]">Allocated residents</span>
              <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">
                {allocatedStudents.length}
              </p>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#ededed]/[0.08] pb-3">
            <button
              onClick={() => setActiveTab('vacant')}
              className={`h-9 px-3.5 rounded-lg font-medium text-xs flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                activeTab === 'vacant'
                  ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                  : 'text-[#7e8088] hover:text-[#ededed] border border-transparent'
              }`}
            >
              <BedDouble className="w-4 h-4" strokeWidth={1.5} />
              <span className="tabular-nums">Vacant rooms ({allVacantRooms.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('queue')}
              className={`h-9 px-3.5 rounded-lg font-medium text-xs flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                activeTab === 'queue'
                  ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                  : 'text-[#7e8088] hover:text-[#ededed] border border-transparent'
              }`}
            >
              <Clock className="w-4 h-4" strokeWidth={1.5} />
              <span className="tabular-nums">Waiting queue ({adminQueue.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('residents')}
              className={`h-9 px-3.5 rounded-lg font-medium text-xs flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                activeTab === 'residents'
                  ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                  : 'text-[#7e8088] hover:text-[#ededed] border border-transparent'
              }`}
            >
              <Users className="w-4 h-4" strokeWidth={1.5} />
              <span className="tabular-nums">Residents ({allocatedStudents.length})</span>
            </button>
          </div>

          {/* TAB 1: VACANT ROOMS */}
          {activeTab === 'vacant' && (
            <div className="space-y-4">
              <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="relative flex-1 w-full">
                  <Search
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    placeholder="Search room number or block"
                    value={vacantSearch}
                    onChange={(e) => setVacantSearch(e.target.value)}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-xs text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">
                  <div className="flex flex-wrap items-center gap-1 bg-[#141518] p-1 rounded-lg border border-[#ededed]/[0.08]">
                    {['ALL', 'Block A', 'Block B', 'Block C'].map((b) => (
                      <button
                        key={b}
                        onClick={() => setVacantBlockFilter(b)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          vacantBlockFilter === b
                            ? 'bg-[#22252a] text-[#ededed]'
                            : 'text-[#7e8088] hover:text-[#ededed]'
                        }`}
                      >
                        {b === 'ALL' ? 'All blocks' : b}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 bg-[#141518] p-1 rounded-lg border border-[#ededed]/[0.08]">
                    {[
                      { id: 'ALL', label: 'All' },
                      { id: 'AC', label: 'AC' },
                      { id: 'NON_AC', label: 'Non-AC' }
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setVacantTypeFilter(t.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          vacantTypeFilter === t.id
                            ? 'bg-[#22252a] text-[#ededed]'
                            : 'text-[#7e8088] hover:text-[#ededed]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {loadingVacant ? (
                <div className="py-12 text-center text-[#7e8088] text-xs">Loading vacant rooms</div>
              ) : filteredVacantRooms.length === 0 ? (
                <div className="p-10 text-center bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl space-y-1">
                  <p className="text-sm font-medium text-[#ededed]">No matching rooms</p>
                  <p className="text-xs text-[#7e8088]">Adjust block or room type filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredVacantRooms.map((room) => {
                    const vacantCount = room.capacity - room.occupancy;
                    const occupancyPercentage = (room.occupancy / room.capacity) * 100;

                    return (
                      <div
                        key={room.id}
                        className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-medium font-mono text-[#ededed]">
                                {room.roomNumber}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded bg-[#22252a] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                                {room.block} · F{room.floor}
                              </span>
                            </div>

                            <span className="px-2 py-0.5 rounded text-xs font-mono text-[#4cc38a] bg-[#4cc38a]/10 border border-[#4cc38a]/25 tabular-nums">
                              {vacantCount} {vacantCount === 1 ? 'bed' : 'beds'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#a1a1a6]">{room.type}</span>
                            <span className="font-mono tabular-nums text-[#ededed]">
                              ₹{room.basePrice?.toLocaleString()}{' '}
                              <span className="text-[#7e8088]">/ sem</span>
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-[#7e8088] font-mono tabular-nums">
                              <span>
                                {room.occupancy} / {room.capacity} occupied
                              </span>
                              <span className="text-[#4cc38a]">{vacantCount} free</span>
                            </div>
                            <div className="w-full bg-[#22252a] h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-[#d99b26] h-full rounded-full"
                                style={{ width: `${occupancyPercentage}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(room.amenities
                              ? room.amenities.split(', ')
                              : ['WiFi', 'Attached bath']
                            ).map((am, i) => (
                              <span
                                key={i}
                                className="text-xs bg-[#141518] text-[#7e8088] px-2 py-0.5 rounded border border-[#ededed]/[0.08]"
                              >
                                {am}
                              </span>
                            ))}
                          </div>

                          {room.students && room.students.length > 0 ? (
                            <div className="p-3 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] space-y-1 text-xs">
                              <span className="text-[#7e8088] block">Current occupants</span>
                              {room.students.map((st) => (
                                <div
                                  key={st.id}
                                  className="flex items-center justify-between text-[#a1a1a6]"
                                >
                                  <span className="text-[#ededed]">{st.name}</span>
                                  <span className="text-[#7e8088] font-mono tabular-nums">
                                    {st.preference?.studySchedule || 'FLEXIBLE'} ·{' '}
                                    {st.preference?.sleepTime || '23:00'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-3 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] text-xs text-[#7e8088]">
                              Entire room vacant
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleOpenAllocateForRoom(room)}
                          className="w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] border border-[#ededed]/[0.08] text-[#ededed] font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                          <span>Allocate bed</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: QUEUE */}
          {activeTab === 'queue' && (
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Compatibility allocation queue
                  </h2>
                  <p className="text-xs text-[#7e8088] mt-0.5">
                    Matches sleep schedule, cleanliness, and study habits with open beds.
                  </p>
                </div>

                <span className="text-xs font-mono text-[#e5a93c] tabular-nums self-start sm:self-auto">
                  {adminQueue.length} pending
                </span>
              </div>

              {loadingQueue ? (
                <div className="py-12 text-center text-[#7e8088] text-xs">
                  Computing recommendations
                </div>
              ) : adminQueue.length === 0 ? (
                <div className="p-8 text-center bg-[#141518] border border-[#ededed]/[0.08] rounded-xl text-[#4cc38a] text-xs flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>All registered students have room allotments.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {adminQueue.map((item) => (
                    <div
                      key={item.student.id}
                      className="p-4 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#ededed] text-sm">
                            {item.student.name}
                          </span>
                          <span className="text-xs text-[#7e8088] font-mono">
                            {item.student.rollNumber}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-[#22252a] text-[#a1a1a6] font-mono">
                            {item.preference?.studySchedule}
                          </span>
                        </div>
                        <p className="text-xs text-[#7e8088] mt-1 font-mono tabular-nums">
                          Bedtime {item.preference?.sleepTime} · Cleanliness{' '}
                          {item.preference?.cleanlinessLevel}/5 · Noise{' '}
                          {item.preference?.noiseTolerance}
                        </p>
                      </div>

                      {item.topRecommendations && item.topRecommendations[0] && (
                        <div className="flex items-center gap-3 bg-[#191b1f] border border-[#ededed]/[0.08] p-3 rounded-lg shrink-0">
                          <div className="text-right">
                            <span className="text-xs font-medium text-[#ededed] font-mono">
                              Room {item.topRecommendations[0].room.roomNumber}
                            </span>
                            <span className="text-xs font-mono text-[#4cc38a] ml-2 tabular-nums">
                              {item.topRecommendations[0].compatibilityScore}% match
                            </span>
                            <p className="text-xs text-[#7e8088]">
                              {item.topRecommendations[0].room.type} (
                              {item.topRecommendations[0].room.block})
                            </p>
                          </div>

                          <button
                            onClick={() =>
                              handleQueueAllocate(
                                item.student.id,
                                item.topRecommendations[0].room.id,
                                item.student.name,
                                item.topRecommendations[0].room.roomNumber
                              )
                            }
                            className="h-8 px-3 bg-[#ededed] hover:bg-white text-[#141518] text-xs font-medium rounded-md transition-colors duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Allocate</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RESIDENTS */}
          {activeTab === 'residents' && (
            <div className="space-y-4">
              <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative flex-1 w-full">
                  <Search
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    placeholder="Search student name, roll number, or room"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchAllocatedStudents()}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-xs text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto shrink-0">
                  {['ALL', 'Block A', 'Block B', 'Block C'].map((b) => (
                    <button
                      key={b}
                      onClick={() => setResidentBlockFilter(b)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        residentBlockFilter === b
                          ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                          : 'bg-[#141518] text-[#7e8088] hover:text-[#ededed] border border-[#ededed]/[0.08]'
                      }`}
                    >
                      {b === 'ALL' ? 'All blocks' : b}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-medium text-[#ededed]">Residents directory</h2>
                  <span className="text-xs text-[#7e8088] font-mono tabular-nums">
                    {allocatedStudents.length} occupants
                  </span>
                </div>

                {loadingAllocated ? (
                  <div className="py-12 text-center text-[#7e8088] text-xs">Loading directory</div>
                ) : allocatedStudents.length === 0 ? (
                  <div className="p-8 text-center bg-[#141518] border border-[#ededed]/[0.08] rounded-xl text-[#7e8088] text-xs">
                    No allocated students match your filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#141518] text-[#7e8088] border-b border-[#ededed]/[0.08]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Student</th>
                          <th className="py-3 px-4 font-medium">Room</th>
                          <th className="py-3 px-4 font-medium">Type</th>
                          <th className="py-3 px-4 font-medium">Roommates</th>
                          <th className="py-3 px-4 font-medium">Habits</th>
                          <th className="py-3 px-4 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ededed]/[0.06]">
                        {allocatedStudents.map((s) => (
                          <tr
                            key={s.id}
                            className="hover:bg-[#22252a]/40 transition-colors duration-150"
                          >
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-md bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-medium text-xs text-[#ededed] shrink-0">
                                  {s.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-[#ededed]">{s.name}</p>
                                  <p className="text-xs text-[#7e8088] font-mono">
                                    {s.rollNumber || s.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-mono text-[#e5a93c]">Room {s.roomNumber}</span>
                              <p className="text-xs text-[#7e8088] mt-0.5 tabular-nums">
                                {s.roomDetails?.block} · F{s.roomDetails?.floor}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="text-[#ededed]">
                                {s.roomDetails?.type || 'Standard'}
                              </span>
                              <p className="text-xs text-[#7e8088] font-mono tabular-nums">
                                ₹{s.roomDetails?.basePrice?.toLocaleString()} / sem
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              {s.roommates && s.roommates.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {s.roommates.map((rm) => (
                                    <span
                                      key={rm.id}
                                      className="bg-[#141518] px-2 py-0.5 rounded border border-[#ededed]/[0.08] text-xs text-[#a1a1a6]"
                                    >
                                      {rm.name} ({rm.rollNumber})
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[#7e8088]">Single occupant</span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap font-mono text-xs text-[#a1a1a6] tabular-nums">
                              {s.preference?.studySchedule || 'FLEXIBLE'} ·{' '}
                              {s.preference?.sleepTime || '23:00'}
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                onClick={() => handleDeallocate(s.id, s.name, s.roomNumber)}
                                className="h-7 px-2.5 bg-[#e5484d]/10 hover:bg-[#e5484d]/20 text-[#e5484d] border border-[#e5484d]/25 rounded-md text-xs font-medium transition-colors duration-150 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <UserMinus className="w-3.5 h-3.5" strokeWidth={1.5} />
                                <span>Vacate</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ALLOCATE MODAL */}
          {showAllocateModal && (
            <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-[#191b1f] border border-[#ededed]/[0.1] rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 animate-enter">
                <div className="flex items-center justify-between border-b border-[#ededed]/[0.08] pb-3">
                  <div>
                    <h3 className="font-medium text-[#ededed] text-base">Allocate vacant room</h3>
                    <p className="text-xs text-[#7e8088]">
                      Assign a resident and generate semester billing
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAllocateModal(false)}
                    className="p-1.5 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>

                <form onSubmit={handleSubmitAllocation} className="space-y-4 text-xs">
                  <div className="space-y-2">
                    <label className="block font-medium text-[#a1a1a6]">Target room</label>
                    <select
                      value={modalRoomId}
                      onChange={(e) => setModalRoomId(e.target.value)}
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                      required
                    >
                      {allVacantRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} ({r.block}, Floor {r.floor}) — {r.type} [
                          {r.occupancy}/{r.capacity} occupied · {r.capacity - r.occupancy} vacant]
                        </option>
                      ))}
                    </select>

                    {selectedModalRoom && (
                      <div className="p-3 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] flex items-center justify-between">
                        <div>
                          <span className="font-medium font-mono text-[#ededed]">
                            Room {selectedModalRoom.roomNumber}
                          </span>
                          <span className="text-[#7e8088] ml-2">
                            {selectedModalRoom.block} · {selectedModalRoom.type}
                          </span>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <span className="text-[#4cc38a]">
                            {selectedModalRoom.capacity - selectedModalRoom.occupancy} bed(s) open
                          </span>
                          <p className="text-[#7e8088]">
                            ₹{selectedModalRoom.basePrice?.toLocaleString()} / sem
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block font-medium text-[#a1a1a6]">Resident source</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setModalMode('NEW_STUDENT')}
                        className={`p-2.5 rounded-lg border font-medium flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer ${
                          modalMode === 'NEW_STUDENT'
                            ? 'bg-[#22252a] border-[#ededed]/[0.16] text-[#ededed]'
                            : 'bg-[#141518] border-[#ededed]/[0.08] text-[#7e8088] hover:text-[#ededed]'
                        }`}
                      >
                        <UserPlus className="w-4 h-4" strokeWidth={1.5} />
                        <span>New student</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setModalMode('EXISTING_STUDENT')}
                        className={`p-2.5 rounded-lg border font-medium flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer ${
                          modalMode === 'EXISTING_STUDENT'
                            ? 'bg-[#22252a] border-[#ededed]/[0.16] text-[#ededed]'
                            : 'bg-[#141518] border-[#ededed]/[0.08] text-[#7e8088] hover:text-[#ededed]'
                        }`}
                      >
                        <Users className="w-4 h-4" strokeWidth={1.5} />
                        <span className="tabular-nums">Waiting list ({adminQueue.length})</span>
                      </button>
                    </div>
                  </div>

                  {modalMode === 'NEW_STUDENT' ? (
                    <div className="space-y-3 bg-[#141518] p-4 rounded-xl border border-[#ededed]/[0.08]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[#7e8088] mb-1">Full name *</label>
                          <input
                            type="text"
                            placeholder="Aarav Patel"
                            value={newStudent.name}
                            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[#7e8088] mb-1">Roll number</label>
                          <input
                            type="text"
                            placeholder="CS23B099"
                            value={newStudent.rollNumber}
                            onChange={(e) =>
                              setNewStudent({ ...newStudent, rollNumber: e.target.value })
                            }
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] font-mono focus:outline-none focus:border-[#d99b26]"
                          />
                        </div>

                        <div>
                          <label className="block text-[#7e8088] mb-1">Email *</label>
                          <input
                            type="email"
                            placeholder="aarav.patel@hostel.edu"
                            value={newStudent.email}
                            onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[#7e8088] mb-1">Phone number</label>
                          <input
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={newStudent.phone}
                            onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] font-mono focus:outline-none focus:border-[#d99b26]"
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#ededed]/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[#7e8088] mb-1">Study schedule</label>
                          <select
                            value={newStudent.studySchedule}
                            onChange={(e) =>
                              setNewStudent({ ...newStudent, studySchedule: e.target.value })
                            }
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-2.5 py-1.5 text-[#ededed] focus:outline-none"
                          >
                            <option value="NIGHT_OWL">Night Owl</option>
                            <option value="EARLY_BIRD">Early Bird</option>
                            <option value="FLEXIBLE">Flexible</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[#7e8088] mb-1">Bedtime</label>
                          <select
                            value={newStudent.sleepTime}
                            onChange={(e) =>
                              setNewStudent({ ...newStudent, sleepTime: e.target.value })
                            }
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-2.5 py-1.5 text-[#ededed] font-mono focus:outline-none"
                          >
                            <option value="21:30">09:30 PM</option>
                            <option value="22:30">10:30 PM</option>
                            <option value="23:30">11:30 PM</option>
                            <option value="00:30">12:30 AM</option>
                            <option value="01:30">01:30 AM</option>
                            <option value="02:30">02:30 AM</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[#7e8088] mb-1">Cleanliness</label>
                          <select
                            value={newStudent.cleanlinessLevel}
                            onChange={(e) =>
                              setNewStudent({
                                ...newStudent,
                                cleanlinessLevel: parseInt(e.target.value, 10)
                              })
                            }
                            className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-2.5 py-1.5 text-[#ededed] focus:outline-none"
                          >
                            <option value="5">5 - Spotless</option>
                            <option value="4">4 - Neat</option>
                            <option value="3">3 - Moderate</option>
                            <option value="2">2 - Relaxed</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 bg-[#141518] p-4 rounded-xl border border-[#ededed]/[0.08]">
                      <label className="block font-medium text-[#a1a1a6]">
                        Student from waiting list
                      </label>
                      {adminQueue.length === 0 ? (
                        <p className="text-[#e5a93c]">No students in the unassigned queue.</p>
                      ) : (
                        <select
                          value={modalStudentId}
                          onChange={(e) => setModalStudentId(e.target.value)}
                          className="w-full bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                          required
                        >
                          {adminQueue.map((item) => (
                            <option key={item.student.id} value={item.student.id}>
                              {item.student.name} ({item.student.rollNumber}) —{' '}
                              {item.preference?.studySchedule}, Bedtime {item.preference?.sleepTime}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <p className="p-3 bg-[#141518] border border-[#ededed]/[0.08] rounded-lg text-[#a1a1a6]">
                    Allocating updates the resident registry and issues the semester fee invoice for{' '}
                    <strong className="font-mono text-[#ededed]">
                      Room {selectedModalRoom?.roomNumber}
                    </strong>
                    .
                  </p>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAllocateModal(false)}
                      className="h-9 px-4 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] font-medium rounded-lg transition-colors duration-150 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={allocating}
                      className="h-9 px-4 bg-[#ededed] hover:bg-white text-[#141518] font-medium rounded-lg transition-colors duration-150 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="w-4 h-4" strokeWidth={1.5} />
                      <span>{allocating ? 'Allocating' : 'Confirm allocation'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* STUDENT VIEW */
        <div className="space-y-6">
          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#e5a93c] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-[#ededed]">Student view</p>
                <p className="text-[#a1a1a6] mt-0.5">
                  Room allotments are managed by the Warden. Switch persona to allocate vacant rooms.
                </p>
              </div>
            </div>

            <button
              onClick={() => onSwitchRole && onSwitchRole('WARDEN')}
              className="h-8 px-3 bg-[#22252a] hover:bg-[#2a2e35] border border-[#ededed]/[0.08] text-[#ededed] font-medium text-xs rounded-lg transition-colors duration-150 flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <span>Switch to Warden</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">Room Allotment</h1>
            <p className="text-sm text-[#a1a1a6] mt-1">
              Official residential record issued by the hostel administration.
            </p>
          </div>

          {loadingMyAlloc ? (
            <div className="py-12 text-center text-[#7e8088] text-xs">Loading allotment</div>
          ) : myAllocation?.allocated ? (
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[#ededed]/[0.08] gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center text-[#e5a93c] shrink-0">
                    <BedDouble className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-medium text-[#ededed]">Allotment certificate</h2>
                      <span className="px-2 py-0.5 rounded text-xs font-mono bg-[#4cc38a]/10 text-[#4cc38a] border border-[#4cc38a]/25">
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-[#7e8088] mt-0.5 font-mono">
                      {myAllocation.allotmentRef} · {myAllocation.term}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs text-[#7e8088]">Issued by</span>
                  <p className="text-xs font-medium text-[#ededed]">
                    {myAllocation.wardenAuthority}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#141518] p-4 rounded-xl border border-[#ededed]/[0.08]">
                  <span className="text-xs text-[#7e8088]">Room</span>
                  <p className="text-2xl font-medium font-mono text-[#e5a93c] mt-1">
                    {myAllocation.roomNumber}
                  </p>
                  <p className="text-xs text-[#a1a1a6] mt-1 tabular-nums">
                    {myAllocation.room?.block} · Floor {myAllocation.room?.floor}
                  </p>
                </div>

                <div className="bg-[#141518] p-4 rounded-xl border border-[#ededed]/[0.08]">
                  <span className="text-xs text-[#7e8088]">Room type</span>
                  <p className="text-base font-medium text-[#ededed] mt-1">
                    {myAllocation.room?.type || 'Double AC'}
                  </p>
                  <p className="text-xs text-[#a1a1a6] mt-1">
                    {myAllocation.room?.amenities || 'AC, High Speed WiFi, Attached Bath'}
                  </p>
                </div>

                <div className="bg-[#141518] p-4 rounded-xl border border-[#ededed]/[0.08]">
                  <span className="text-xs text-[#7e8088]">Semester tariff</span>
                  <p className="text-base font-medium font-mono tabular-nums text-[#ededed] mt-1">
                    ₹{myAllocation.room?.basePrice?.toLocaleString()} / sem
                  </p>
                  <p className="text-xs text-[#a1a1a6] mt-1 font-mono tabular-nums">
                    {myAllocation.room?.occupancy}/{myAllocation.room?.capacity} beds occupied
                  </p>
                </div>
              </div>

              <div className="bg-[#141518] border border-[#ededed]/[0.08] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-[#ededed] text-sm">Roommates</h3>
                  <span className="text-xs text-[#7e8088] font-mono tabular-nums">
                    {myAllocation.roommates?.length || 0} sharing
                  </span>
                </div>

                {myAllocation.roommates && myAllocation.roommates.length > 0 ? (
                  myAllocation.roommates.map((rm) => (
                    <div
                      key={rm.id}
                      className="p-4 bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#ededed] text-sm">{rm.name}</span>
                          <span className="text-xs font-mono text-[#7e8088]">{rm.rollNumber}</span>
                        </div>
                        <p className="text-xs text-[#a1a1a6] mt-1">
                          {rm.email} · {rm.phone || '+91 91234 56790'}
                        </p>
                        <p className="text-xs text-[#4cc38a] mt-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                          <span>{rm.harmonyReason || 'Compatible study and sleep schedule'}</span>
                        </p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-xs text-[#7e8088]">Compatibility</span>
                        <p className="text-xl font-medium font-mono tabular-nums text-[#4cc38a]">
                          {rm.compatibilityScore || 94}%
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#7e8088]">Single occupancy room.</p>
                )}
              </div>

              <div className="p-4 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#a1a1a6]">
                  <FileText className="w-4 h-4 text-[#7e8088]" strokeWidth={1.5} />
                  <span>Residential guidelines</span>
                </div>
                <ul className="text-xs text-[#7e8088] space-y-1 list-disc list-inside">
                  {(myAllocation.rules || []).map((rule, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-10 h-10 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center text-[#e5a93c] mx-auto">
                <Clock className="w-5 h-5" strokeWidth={1.5} />
              </div>

              <div>
                <h3 className="text-base font-medium text-[#ededed]">
                  Allotment pending review
                </h3>
                <p className="text-xs text-[#a1a1a6] mt-2 leading-relaxed">
                  Your lifestyle preferences are in the warden allocation queue. Once assigned, your
                  room number and roommate details will appear here.
                </p>
              </div>

              <div className="p-4 bg-[#141518] rounded-xl border border-[#ededed]/[0.08] text-left text-xs space-y-1.5">
                <span className="text-[#7e8088] block">Submitted profile</span>
                <p className="text-[#ededed] font-mono">
                  Study {preferences.studySchedule} · Bedtime {preferences.sleepTime}
                </p>
                <p className="text-[#ededed] font-mono tabular-nums">
                  Cleanliness {preferences.cleanlinessLevel}/5 · Floor {preferences.preferredFloor}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
