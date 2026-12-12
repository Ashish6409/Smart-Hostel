import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  QrCode,
  LogIn,
  LogOut,
  Search,
  Camera,
  CameraOff,
  RefreshCw,
  Compass,
  AlertTriangle,
  X,
  Printer,
  ShieldAlert
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5Qrcode } from 'html5-qrcode';
import api from '../services/api';

export default function SecurityView({ currentUser }) {
  const isSecurityOrAdmin =
    currentUser?.role === 'SECURITY' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'WARDEN';

  const [passCategory, setPassCategory] = useState('STUDENT_OUTING');
  const [outingType, setOutingType] = useState('DAY_OUTING');
  const [destination, setDestination] = useState('');
  const [expectedReturnTime, setExpectedReturnTime] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [guestPurpose, setGuestPurpose] = useState('');

  const [passes, setPasses] = useState([]);
  const [selectedPassForQR, setSelectedPassForQR] = useState(null);
  const [loadingPasses, setLoadingPasses] = useState(false);

  const [passCodeInput, setPassCodeInput] = useState('');
  const [verifiedPass, setVerifiedPass] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [stampingAction, setStampingAction] = useState(false);
  const [activeRoster, setActiveRoster] = useState({
    studentsOutside: [],
    visitorsInside: [],
    activeVisitorsCount: 0,
    studentsOutsideCount: 0,
    overstayCount: 0
  });
  const [rosterTab, setRosterTab] = useState('students');
  const [loadingRoster, setLoadingRoster] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const qrScannerRef = useRef(null);

  useEffect(() => {
    if (isSecurityOrAdmin) {
      fetchGateRoster();
    } else {
      fetchPasses();
    }

    return () => {
      stopCameraScanner();
    };
  }, [isSecurityOrAdmin]);

  useEffect(() => {
    const today = new Date();
    today.setHours(21, 30, 0, 0);
    const tzOffset = today.getTimezoneOffset() * 60000;
    const localISOTime = new Date(today - tzOffset).toISOString().slice(0, 16);
    setExpectedReturnTime(localISOTime);
  }, []);

  const fetchPasses = async () => {
    setLoadingPasses(true);
    try {
      const res = await api.get('/visitors/all');
      setPasses(res.data.passes || []);
    } catch (err) {
      console.error('Failed to fetch passes:', err);
    } finally {
      setLoadingPasses(false);
    }
  };

  const fetchGateRoster = async () => {
    setLoadingRoster(true);
    try {
      const res = await api.get('/visitors/active');
      setActiveRoster({
        studentsOutside: res.data.studentsOutside || [],
        visitorsInside: res.data.visitorsInside || res.data.visitors || [],
        activeVisitorsCount: res.data.activeVisitorsCount || 0,
        studentsOutsideCount: res.data.studentsOutsideCount || 0,
        overstayCount: res.data.overstayCount || 0
      });
    } catch (err) {
      console.error('Failed to fetch gate roster:', err);
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleCreatePass = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        passType: passCategory,
        targetStudentId: currentUser?.id
      };

      if (passCategory === 'STUDENT_OUTING') {
        if (!destination) {
          alert('Enter your outing destination or reason');
          return;
        }
        payload.outingType = outingType;
        payload.destination = destination;
        payload.visitorPhone = emergencyPhone || currentUser?.phone || '9876543210';
        payload.expectedDeparture = expectedReturnTime
          ? new Date(expectedReturnTime).toISOString()
          : undefined;
      } else {
        if (!visitorName || !visitorPhone) {
          alert('Enter visitor name and phone number');
          return;
        }
        payload.visitorName = visitorName;
        payload.visitorPhone = visitorPhone;
        payload.purpose = guestPurpose || 'Family / Academic Visit';
      }

      const res = await api.post('/visitors/request', payload);

      setDestination('');
      setVisitorName('');
      setVisitorPhone('');
      setGuestPurpose('');
      fetchPasses();
      setSelectedPassForQR(res.data.pass);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to generate pass');
    }
  };

  const handleVerifyCode = async (codeToVerify) => {
    let raw = (codeToVerify || passCodeInput).trim();
    if (!raw) return;

    let code = raw;
    if (raw.startsWith('{') && raw.endsWith('}')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.passCode) code = parsed.passCode;
      } catch (e) {
        // ignore
      }
    }

    const match = code.match(/(EP|VP)-[A-Z0-9\-]+/i);
    if (match) {
      code = match[0].toUpperCase();
    }

    setVerifying(true);
    try {
      const res = await api.get(`/visitors/verify?passCode=${encodeURIComponent(code)}`);
      setVerifiedPass(res.data);
      setPassCodeInput(code);
    } catch (err) {
      alert(err.response?.data?.error || 'Invalid or expired QR pass.');
      setVerifiedPass(null);
    } finally {
      setVerifying(false);
    }
  };

  const handleStampGate = async (action) => {
    if (!verifiedPass?.pass?.passCode) return;

    setStampingAction(true);
    try {
      const res = await api.post('/visitors/stamp-gate', {
        passCode: verifiedPass.pass.passCode,
        action
      });

      if (res.data.isLate) {
        alert(
          `Logged ${res.data.minutesLate} minutes past curfew. Late return recorded for Warden review.`
        );
      } else {
        alert(`Gate ${action === 'EXIT' ? 'exit' : 'entry'} stamped.`);
      }

      setVerifiedPass(null);
      setPassCodeInput('');
      fetchGateRoster();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to stamp gate action');
    } finally {
      setStampingAction(false);
    }
  };

  const startCameraScanner = async () => {
    setCameraError('');
    setCameraActive(true);

    setTimeout(async () => {
      try {
        const cameras = await Html5Qrcode.getCameras().catch(() => []);
        const html5QrCode = new Html5Qrcode('qr-reader');
        qrScannerRef.current = html5QrCode;

        const cameraConfig =
          cameras && cameras.length > 0
            ? cameras[cameras.length - 1].id
            : { facingMode: 'user' };

        await html5QrCode.start(
          cameraConfig,
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            handleVerifyCode(decodedText);
            stopCameraScanner();
          },
          () => {}
        );
      } catch (err) {
        console.warn('Primary camera mode failed, attempting generic webcam:', err);
        try {
          const html5QrCode = qrScannerRef.current || new Html5Qrcode('qr-reader');
          qrScannerRef.current = html5QrCode;
          await html5QrCode.start(
            { facingMode: 'user' },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            (decodedText) => {
              handleVerifyCode(decodedText);
              stopCameraScanner();
            },
            () => {}
          );
        } catch (fallbackErr) {
          console.error('Camera init error:', fallbackErr);
          setCameraError(
            'Camera unavailable or permission denied. Enter the pass code manually or use a test code below.'
          );
          setCameraActive(false);
        }
      }
    }, 200);
  };

  const stopCameraScanner = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current
        .stop()
        .then(() => {
          qrScannerRef.current.clear();
          qrScannerRef.current = null;
        })
        .catch(() => {
          qrScannerRef.current = null;
        });
    }
    setCameraActive(false);
  };

  const getQRPayload = (pass) => pass?.passCode || '';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
            {isSecurityOrAdmin ? 'Gate Terminal' : 'Gate Passes'}
          </h1>
          <p className="text-sm text-[#a1a1a6] mt-1">
            {isSecurityOrAdmin
              ? 'QR verification, curfew validation, and live campus entry/exit roster.'
              : 'Issue digital QR passes for student outings and guest visits.'}
          </p>
        </div>

        {isSecurityOrAdmin && (
          <button
            onClick={fetchGateRoster}
            disabled={loadingRoster}
            className="h-9 px-3.5 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] hover:bg-[#22252a] text-xs font-medium text-[#ededed] flex items-center gap-2 self-start sm:self-auto transition-colors duration-150 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#a1a1a6] ${loadingRoster ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
            <span>Refresh roster</span>
          </button>
        )}
      </div>

      {!isSecurityOrAdmin ? (
        /* STUDENT VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6">
            <h2 className="text-base font-medium text-[#ededed]">New gate pass</h2>
            <p className="text-xs text-[#7e8088] mt-0.5 mb-4">
              Generates a QR clearance code for gate scanning
            </p>

            <div className="flex p-1 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] mb-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setPassCategory('STUDENT_OUTING')}
                className={`flex-1 py-1.5 rounded-md transition-colors duration-150 cursor-pointer ${
                  passCategory === 'STUDENT_OUTING'
                    ? 'bg-[#22252a] text-[#ededed]'
                    : 'text-[#7e8088] hover:text-[#ededed]'
                }`}
              >
                Student outing
              </button>
              <button
                type="button"
                onClick={() => setPassCategory('GUEST_VISITOR')}
                className={`flex-1 py-1.5 rounded-md transition-colors duration-150 cursor-pointer ${
                  passCategory === 'GUEST_VISITOR'
                    ? 'bg-[#22252a] text-[#ededed]'
                    : 'text-[#7e8088] hover:text-[#ededed]'
                }`}
              >
                Guest visitor
              </button>
            </div>

            <form onSubmit={handleCreatePass} className="space-y-3.5 text-xs">
              {passCategory === 'STUDENT_OUTING' ? (
                <>
                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Outing type</label>
                    <select
                      value={outingType}
                      onChange={(e) => setOutingType(e.target.value)}
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                    >
                      <option value="DAY_OUTING">Day outing</option>
                      <option value="NIGHT_OUT">Night out (pre-approved)</option>
                      <option value="WEEKEND_LEAVE">Weekend leave</option>
                      <option value="EMERGENCY_MEDICAL">Medical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Destination & reason</label>
                    <input
                      type="text"
                      required
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="City library, market"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none focus:border-[#d99b26]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Expected return</label>
                    <input
                      type="datetime-local"
                      required
                      value={expectedReturnTime}
                      onChange={(e) => setExpectedReturnTime(e.target.value)}
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26] font-mono"
                    />
                    <span className="text-xs text-[#7e8088] mt-1 block">
                      Campus curfew 21:30
                    </span>
                  </div>

                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Emergency phone</label>
                    <input
                      type="text"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none focus:border-[#d99b26] font-mono"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Visitor name</label>
                    <input
                      type="text"
                      required
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Sunil Sharma"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none focus:border-[#d99b26]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Visitor phone</label>
                    <input
                      type="text"
                      required
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      placeholder="+91 98111 22334"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none focus:border-[#d99b26] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[#a1a1a6] mb-1">Purpose</label>
                    <input
                      type="text"
                      value={guestPurpose}
                      onChange={(e) => setGuestPurpose(e.target.value)}
                      placeholder="Family visit"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] placeholder-[#7e8088] focus:outline-none focus:border-[#d99b26]"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full h-10 mt-2 bg-[#ededed] hover:bg-white text-[#141518] font-medium rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <QrCode className="w-4 h-4" strokeWidth={1.5} />
                <span>
                  Issue {passCategory === 'STUDENT_OUTING' ? 'outing pass' : 'visitor pass'}
                </span>
              </button>
            </form>
          </div>

          {/* Passes Roster */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[#ededed]">Issued passes</h2>
              <span className="text-xs font-mono text-[#7e8088] tabular-nums">
                {passes.length} total
              </span>
            </div>

            {loadingPasses ? (
              <div className="p-8 text-center bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl text-[#7e8088] text-xs">
                Loading passes
              </div>
            ) : passes.length === 0 ? (
              <div className="p-8 text-center bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl text-[#7e8088] text-xs space-y-2">
                <Compass className="w-6 h-6 text-[#7e8088] mx-auto" strokeWidth={1.5} />
                <p>No active passes. Issue a gate pass using the form.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {passes.map((p) => {
                  const isStudent = p.passCode.startsWith('EP-');
                  const isCheckedOut = p.status === 'CHECKED_OUT';
                  const isCheckedIn = p.status === 'CHECKED_IN';

                  return (
                    <div
                      key={p.id}
                      className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-mono text-[#e5a93c] bg-[#e5a93c]/10 px-2 py-0.5 rounded border border-[#e5a93c]/25">
                            {p.passCode}
                          </span>

                          <span className="px-2 py-0.5 rounded bg-[#22252a] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                            {isStudent ? 'Outing' : 'Guest'}
                          </span>

                          <span
                            className={`font-mono px-2 py-0.5 rounded border ${
                              isCheckedOut
                                ? 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                                : isCheckedIn
                                  ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                                  : 'bg-[#22252a] text-[#ededed] border-[#ededed]/[0.12]'
                            }`}
                          >
                            {isCheckedOut
                              ? 'Outside campus'
                              : isCheckedIn
                                ? 'Returned'
                                : 'Ready at gate'}
                          </span>
                        </div>

                        <p className="text-sm text-[#ededed]">
                          {p.visitorName} <span className="text-[#7e8088]">· {p.purpose}</span>
                        </p>

                        <div className="flex items-center gap-4 text-xs text-[#7e8088] font-mono tabular-nums">
                          <span>
                            Curfew{' '}
                            {new Date(p.expectedDeparture).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {p.actualCheckOut && (
                            <span>
                              Left{' '}
                              {new Date(p.actualCheckOut).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedPassForQR(p)}
                        className="h-9 px-3.5 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] border border-[#ededed]/[0.08] text-xs font-medium rounded-lg transition-colors duration-150 flex items-center gap-2 self-start sm:self-auto cursor-pointer shrink-0"
                      >
                        <QrCode className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                        <span>View pass</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SECURITY GUARD TERMINAL */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-5 rounded-xl">
              <p className="text-xs text-[#a1a1a6]">Students outside</p>
              <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">
                {activeRoster.studentsOutsideCount}
              </p>
              <p className="text-xs text-[#7e8088] mt-1">Signed out of campus</p>
            </div>

            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-5 rounded-xl">
              <p className="text-xs text-[#a1a1a6]">Visitors inside</p>
              <p className="text-2xl font-medium text-[#ededed] mt-1 tabular-nums">
                {activeRoster.activeVisitorsCount}
              </p>
              <p className="text-xs text-[#7e8088] mt-1">Checked-in guests</p>
            </div>

            <div className="bg-[#191b1f] border border-[#ededed]/[0.08] p-5 rounded-xl">
              <p className="text-xs text-[#a1a1a6]">Curfew flags</p>
              <p
                className={`text-2xl font-medium mt-1 tabular-nums ${
                  activeRoster.overstayCount > 0 ? 'text-[#e5484d]' : 'text-[#4cc38a]'
                }`}
              >
                {activeRoster.overstayCount}
              </p>
              <p className="text-xs text-[#7e8088] mt-1">Late returns & overstays</p>
            </div>
          </div>

          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-medium text-[#ededed]">QR & pass verification</h2>
                <p className="text-xs text-[#7e8088] mt-0.5">
                  Scan a pass QR code with the camera or enter the pass code below
                </p>
              </div>

              <button
                type="button"
                onClick={cameraActive ? stopCameraScanner : startCameraScanner}
                className={`h-9 px-4 rounded-lg font-medium text-xs flex items-center gap-2 transition-colors duration-150 cursor-pointer shrink-0 self-start sm:self-auto ${
                  cameraActive
                    ? 'bg-[#e5484d]/15 border border-[#e5484d]/30 text-[#e5484d] hover:bg-[#e5484d]/25'
                    : 'bg-[#ededed] hover:bg-white text-[#141518]'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" strokeWidth={1.5} />
                    <span>Stop camera</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" strokeWidth={1.5} />
                    <span>Open camera scanner</span>
                  </>
                )}
              </button>
            </div>

            {cameraActive && (
              <div className="p-4 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl flex flex-col items-center justify-center space-y-3">
                <div className="relative w-full max-w-sm rounded-lg overflow-hidden border border-[#ededed]/[0.16] bg-black">
                  <div id="qr-reader" className="w-full" />
                </div>
                <p className="text-xs text-[#4cc38a] font-mono">
                  Camera active — hold QR pass inside frame
                </p>
              </div>
            )}

            {cameraError && (
              <div className="p-3 bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-xs rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{cameraError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={passCodeInput}
                  onChange={(e) => setPassCodeInput(e.target.value)}
                  placeholder="Enter pass code (e.g. EP-EKT4PL, VP-QR9910)"
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2.5 text-xs text-[#ededed] font-mono uppercase placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                />
              </div>

              <button
                onClick={() => handleVerifyCode()}
                disabled={verifying}
                className="h-10 px-5 bg-[#22252a] hover:bg-[#2a2e35] border border-[#ededed]/[0.12] disabled:opacity-50 text-[#ededed] font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                <span>{verifying ? 'Verifying' : 'Verify pass'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="text-[#7e8088]">Test codes</span>
              <button
                onClick={() => {
                  setPassCodeInput('EP-STUDENT-OUT');
                  handleVerifyCode('EP-STUDENT-OUT');
                }}
                className="px-2.5 py-1 rounded-md bg-[#141518] hover:bg-[#22252a] text-[#a1a1a6] hover:text-[#ededed] border border-[#ededed]/[0.08] font-mono transition-colors duration-150 cursor-pointer"
              >
                EP-STUDENT-OUT
              </button>
              <button
                onClick={() => {
                  setPassCodeInput('EP-STUDENT-RET');
                  handleVerifyCode('EP-STUDENT-RET');
                }}
                className="px-2.5 py-1 rounded-md bg-[#141518] hover:bg-[#22252a] text-[#a1a1a6] hover:text-[#ededed] border border-[#ededed]/[0.08] font-mono transition-colors duration-150 cursor-pointer"
              >
                EP-STUDENT-RET
              </button>
              <button
                onClick={() => {
                  setPassCodeInput('VP-QR9910');
                  handleVerifyCode('VP-QR9910');
                }}
                className="px-2.5 py-1 rounded-md bg-[#141518] hover:bg-[#22252a] text-[#a1a1a6] hover:text-[#ededed] border border-[#ededed]/[0.08] font-mono transition-colors duration-150 cursor-pointer"
              >
                VP-QR9910
              </button>
            </div>

            {verifiedPass && (
              <div className="p-5 rounded-xl bg-[#141518] border border-[#d99b26]/35 space-y-4 animate-enter">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ededed]/[0.08] pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-medium text-[#ededed] text-xs">
                      {verifiedPass.pass?.visitorName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#ededed] text-sm">
                          {verifiedPass.pass?.visitorName}
                        </span>
                        <span className="font-mono text-xs text-[#e5a93c]">
                          {verifiedPass.pass?.passCode}
                        </span>
                      </div>
                      <p className="text-xs text-[#7e8088] font-mono">
                        {verifiedPass.isStudentPass
                          ? `Room ${verifiedPass.pass?.student?.roomNumber || 'A-104'} · ${
                              verifiedPass.pass?.student?.rollNumber || 'CS23B042'
                            }`
                          : `Visiting ${verifiedPass.pass?.student?.name} (Room ${verifiedPass.pass?.student?.roomNumber})`}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-mono px-2.5 py-0.5 rounded border self-start sm:self-auto ${
                      verifiedPass.isPastCurfew
                        ? 'bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25'
                        : verifiedPass.status === 'CHECKED_OUT'
                          ? 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                          : 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                    }`}
                  >
                    {verifiedPass.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#7e8088] block">Purpose</span>
                    <span className="text-[#ededed]">{verifiedPass.pass?.purpose}</span>
                  </div>
                  <div>
                    <span className="text-[#7e8088] block">Permitted return</span>
                    <span className="text-[#ededed] font-mono tabular-nums">
                      {new Date(verifiedPass.pass?.expectedDeparture).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {verifiedPass.isPastCurfew && (
                  <div className="p-3 bg-[#e5484d]/10 border border-[#e5484d]/25 rounded-lg text-xs text-[#e5484d] flex items-center gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span className="tabular-nums">
                      Curfew exceeded by {verifiedPass.minutesLate} minutes. Late return will be
                      logged for the Warden.
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#ededed]/[0.08]">
                  <button
                    onClick={() => setVerifiedPass(null)}
                    className="h-9 px-3.5 rounded-lg bg-[#22252a] hover:bg-[#2a2e35] text-[#a1a1a6] hover:text-[#ededed] text-xs font-medium transition-colors duration-150 cursor-pointer"
                  >
                    Clear
                  </button>

                  {verifiedPass.nextAllowedAction === 'EXIT' && (
                    <button
                      onClick={() => handleStampGate('EXIT')}
                      disabled={stampingAction}
                      className="h-9 px-4 bg-[#d99b26] hover:bg-[#e5a93c] text-[#141518] font-medium text-xs rounded-lg flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      <span>{stampingAction ? 'Stamping' : 'Stamp exit'}</span>
                    </button>
                  )}

                  {verifiedPass.nextAllowedAction === 'ENTRY' && (
                    <button
                      onClick={() => handleStampGate('ENTRY')}
                      disabled={stampingAction}
                      className="h-9 px-4 bg-[#4cc38a] hover:bg-[#5cd098] text-[#141518] font-medium text-xs rounded-lg flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" strokeWidth={1.5} />
                      <span>{stampingAction ? 'Stamping' : 'Stamp entry'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Gate Roster */}
          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ededed]/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRosterTab('students')}
                  className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer tabular-nums ${
                    rosterTab === 'students'
                      ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                      : 'text-[#7e8088] hover:text-[#ededed] bg-[#141518] border border-[#ededed]/[0.08]'
                  }`}
                >
                  Students outside ({activeRoster.studentsOutsideCount})
                </button>
                <button
                  onClick={() => setRosterTab('visitors')}
                  className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer tabular-nums ${
                    rosterTab === 'visitors'
                      ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                      : 'text-[#7e8088] hover:text-[#ededed] bg-[#141518] border border-[#ededed]/[0.08]'
                  }`}
                >
                  Visitors inside ({activeRoster.activeVisitorsCount})
                </button>
              </div>

              <span className="text-xs text-[#7e8088] font-mono">Live gate log</span>
            </div>

            {rosterTab === 'students' ? (
              <div className="space-y-2.5">
                {activeRoster.studentsOutside.length === 0 ? (
                  <div className="p-8 text-center text-[#7e8088] text-xs">
                    All hostel residents are currently inside campus.
                  </div>
                ) : (
                  activeRoster.studentsOutside.map((s) => (
                    <div
                      key={s.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        s.isPastCurfew
                          ? 'bg-[#e5484d]/5 border-[#e5484d]/30'
                          : 'bg-[#141518] border-[#ededed]/[0.08]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#ededed] text-sm">{s.visitorName}</span>
                          <span className="text-xs font-mono text-[#e5a93c]">{s.passCode}</span>
                          <span className="text-xs text-[#7e8088] font-mono">
                            Room {s.student?.roomNumber} · {s.student?.rollNumber}
                          </span>
                          {s.isPastCurfew && (
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#e5484d]/10 text-[#e5484d] border border-[#e5484d]/25 tabular-nums">
                              Late {s.minutesLate}m
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#a1a1a6] mt-1 font-mono tabular-nums">
                          {s.purpose} · Left{' '}
                          {s.actualCheckOut
                            ? new Date(s.actualCheckOut).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : 'Earlier'}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setPassCodeInput(s.passCode);
                          handleVerifyCode(s.passCode);
                        }}
                        className="h-8 px-3 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 self-start sm:self-auto cursor-pointer"
                      >
                        Verify return
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeRoster.visitorsInside.length === 0 ? (
                  <div className="p-8 text-center text-[#7e8088] text-xs">
                    No guest visitors currently checked in.
                  </div>
                ) : (
                  activeRoster.visitorsInside.map((v) => (
                    <div
                      key={v.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        v.isOverstay
                          ? 'bg-[#e5484d]/5 border-[#e5484d]/30'
                          : 'bg-[#141518] border-[#ededed]/[0.08]'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#ededed] text-sm">{v.visitorName}</span>
                          <span className="text-xs font-mono text-[#e5a93c]">{v.passCode}</span>
                          {v.isOverstay && (
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#e5484d]/10 text-[#e5484d] border border-[#e5484d]/25">
                              Overstay
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#a1a1a6] mt-1 font-mono tabular-nums">
                          Visiting {v.student?.name} (Room {v.student?.roomNumber}) ·{' '}
                          {v.visitorPhone}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setPassCodeInput(v.passCode);
                          handleVerifyCode(v.passCode);
                        }}
                        className="h-8 px-3 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 self-start sm:self-auto cursor-pointer"
                      >
                        Verify exit
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* GATE CLEARANCE PASS CARD MODAL */}
      {selectedPassForQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="relative w-full max-w-sm bg-[#191b1f] border border-[#ededed]/[0.12] rounded-2xl p-6 flex flex-col items-center text-center space-y-5 animate-enter">
            <button
              onClick={() => setSelectedPassForQR(null)}
              className="absolute top-4 right-4 p-1.5 text-[#7e8088] hover:text-[#ededed] rounded-lg hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
              aria-label="Close pass"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <div className="w-full text-left border-b border-[#ededed]/[0.08] pb-4 pr-6">
              <div className="flex items-center gap-2 text-xs text-[#7e8088]">
                <ShieldCheck className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                <span>SmartHostel gate clearance</span>
              </div>
              <h3 className="text-lg font-medium text-[#ededed] mt-2">
                {selectedPassForQR.visitorName}
              </h3>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#a1a1a6]">
                  {selectedPassForQR.passCode.startsWith('EP-')
                    ? 'Resident student outing'
                    : 'Guest visitor pass'}
                </span>
                <span className="text-xs font-mono text-[#e5a93c]">
                  {selectedPassForQR.passCode}
                </span>
              </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-[#ededed]/20">
              <QRCodeSVG
                value={getQRPayload(selectedPassForQR)}
                size={176}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="w-full bg-[#141518] rounded-xl p-3.5 text-xs text-left space-y-2 border border-[#ededed]/[0.08]">
              <div className="flex justify-between gap-3">
                <span className="text-[#7e8088]">Purpose</span>
                <span className="text-[#ededed] truncate max-w-44">
                  {selectedPassForQR.purpose}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#7e8088]">Return curfew</span>
                <span className="text-[#4cc38a] font-mono tabular-nums">
                  {new Date(selectedPassForQR.expectedDeparture).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#7e8088]">Status</span>
                <span className="text-[#e5a93c] font-mono">{selectedPassForQR.status}</span>
              </div>
            </div>

            <div className="w-full flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 h-9 rounded-lg bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] border border-[#ededed]/[0.08] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPassForQR(null)}
                className="flex-1 h-9 rounded-lg bg-[#ededed] hover:bg-white text-[#141518] text-xs font-medium transition-colors duration-150 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
