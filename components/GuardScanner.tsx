import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCw, CheckCircle, Search, AlertCircle } from 'lucide-react';
import { analyzeLicensePlate } from '../services/geminiService';
import { Employee, VehicleType } from '../types';

const GuardScanner: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{ plate: string | null; type: string | null } | null>(null);
  const [matchedEmployee, setMatchedEmployee] = useState<Employee | null>(null);
  const [manualMode, setManualMode] = useState(false);

  // Start Camera
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setScanning(true);
      setResult(null);
      setMatchedEmployee(null);
    } catch (err) {
      alert("Cannot access camera");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setScanning(false);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setAnalyzing(true);
    
    // Draw frame to canvas
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context?.drawImage(videoRef.current, 0, 0);
    
    // Get Base64
    const base64Image = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
    
    // Call Gemini
    const aiResult = await analyzeLicensePlate(base64Image);
    setResult(aiResult);
    setAnalyzing(false);
    stopCamera();

    // Mock Search Logic based on Plate
    if (aiResult.plate) {
        // In real app: await supabase.from('vehicles').select('*, employee:employees(*)').eq('plate_number', aiResult.plate)
        // Mocking:
        const mockEmp: Employee = {
            id: '1',
            employee_code: 'E001',
            first_name: 'Somchai',
            last_name: 'Dee',
            department: 'Engineering',
            position: 'Senior Engineer',
            photo_url: 'https://ui-avatars.com/api/?name=Somchai+Dee&background=random'
        };
        // Simulate hit or miss
        if (Math.random() > 0.3) setMatchedEmployee(mockEmp);
        else setMatchedEmployee(null); 
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
      e.preventDefault();
      // Logic for manual search if employee has no car ("Win Taxi")
      const mockEmp: Employee = {
        id: '99',
        employee_code: 'E099',
        first_name: 'Nadech',
        last_name: 'Wong',
        department: 'Admin',
        position: 'Clerk',
        photo_url: 'https://ui-avatars.com/api/?name=Nadech+Wong&background=random'
    };
    setMatchedEmployee(mockEmp);
    setResult({ plate: 'NO-VEHICLE', type: VehicleType.TAXI_WIN });
    setManualMode(false);
  };

  const handleSaveLog = async () => {
    // Save to Supabase
    alert(`Saved Log: ${matchedEmployee?.first_name} via ${result?.type || 'Win/Taxi'}`);
    // Reset
    setResult(null);
    setMatchedEmployee(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
       {/* Header */}
      <header className="bg-white/80 backdrop-blur-md px-6 py-4 shadow-sm flex justify-between items-center z-10 sticky top-0">
        <div>
            <h1 className="text-xl font-semibold text-slate-800">Scanner</h1>
            <p className="text-xs text-slate-500">Gate A • Guard View</p>
        </div>
        <button onClick={onLogout} className="text-slate-400 hover:text-slate-600">
            <RefreshCw size={20} />
        </button>
      </header>

      <main className="flex-1 p-4 flex flex-col items-center justify-center relative">
        
        {/* Camera View */}
        {scanning && (
            <div className="absolute inset-0 bg-black z-20 flex flex-col items-center justify-center">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover opacity-80" />
                <canvas ref={canvasRef} className="hidden" />
                
                {/* Overlay UI */}
                <div className="absolute top-1/4 w-64 h-32 border-2 border-teal-400 rounded-lg shadow-[0_0_20px_rgba(45,212,191,0.5)] flex items-center justify-center">
                    <p className="text-teal-400 text-xs bg-black/50 px-2 py-1 rounded">Align License Plate</p>
                </div>

                <div className="absolute bottom-10 w-full flex justify-center gap-4 px-6">
                    <button onClick={stopCamera} className="bg-white/20 backdrop-blur text-white px-6 py-3 rounded-full">Cancel</button>
                    <button 
                        onClick={captureAndAnalyze} 
                        disabled={analyzing}
                        className="bg-teal-400 text-white w-20 h-20 rounded-full flex items-center justify-center shadow-lg shadow-teal-500/50 ring-4 ring-teal-400/30 animate-pulse"
                    >
                        {analyzing ? <RefreshCw className="animate-spin" /> : <Camera size={32} />}
                    </button>
                </div>
            </div>
        )}

        {/* Initial State / Results */}
        {!scanning && !matchedEmployee && (
            <div className="w-full max-w-md space-y-6">
                 <div className="bg-white p-6 rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 text-center py-12">
                    <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4 text-teal-500">
                        <Camera size={32} />
                    </div>
                    <h2 className="text-slate-800 font-medium text-lg">Ready to Scan</h2>
                    <p className="text-slate-400 text-sm mt-2 mb-8">Point camera at vehicle license plate</p>
                    <button onClick={startCamera} className="w-full bg-gradient-to-r from-teal-400 to-cyan-500 text-white py-4 rounded-xl shadow-lg shadow-teal-200 font-medium text-lg transform transition active:scale-95">
                        Start Scanner
                    </button>
                    <div className="mt-4 flex items-center justify-center gap-2">
                         <span className="h-px w-10 bg-slate-200"></span>
                         <span className="text-xs text-slate-400 uppercase">Or</span>
                         <span className="h-px w-10 bg-slate-200"></span>
                    </div>
                    <button onClick={() => setManualMode(true)} className="mt-4 text-slate-500 text-sm font-medium hover:text-teal-500 transition">
                        Manual Entry / No Vehicle
                    </button>
                 </div>
            </div>
        )}

        {/* Manual Search Modal */}
        {manualMode && (
             <div className="absolute inset-0 bg-white/95 backdrop-blur z-30 flex flex-col p-6 animate-in slide-in-from-bottom">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-lg font-semibold text-slate-800">Manual Entry</h3>
                    <button onClick={() => setManualMode(false)} className="text-slate-400">Close</button>
                 </div>
                 <form onSubmit={handleManualSearch} className="space-y-4">
                     <input type="text" placeholder="Search Employee Name..." className="w-full p-4 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-teal-200" />
                     <button type="submit" className="w-full bg-slate-800 text-white py-4 rounded-xl flex items-center justify-center gap-2">
                        <Search size={18} /> Search
                     </button>
                 </form>
                 <div className="mt-8">
                     <h4 className="text-xs uppercase text-slate-400 font-bold mb-4">Quick Actions</h4>
                     <button onClick={handleManualSearch} className="w-full bg-orange-50 text-orange-600 py-3 rounded-xl border border-orange-100 mb-2">
                         Record as Motorbike Taxi (Win)
                     </button>
                 </div>
             </div>
        )}

        {/* Result Card */}
        {!scanning && matchedEmployee && (
            <div className="w-full max-w-md animate-in zoom-in duration-300">
                <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-white">
                    {/* Header Image */}
                    <div className="h-32 bg-gradient-to-br from-teal-400 to-cyan-300 relative">
                        <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2">
                            <img src={matchedEmployee.photo_url} alt="Profile" className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover" />
                        </div>
                    </div>
                    
                    <div className="pt-12 pb-6 px-6 text-center">
                        <h2 className="text-2xl font-bold text-slate-800">{matchedEmployee.first_name} {matchedEmployee.last_name}</h2>
                        <p className="text-slate-500 font-medium">{matchedEmployee.position}</p>
                        <p className="text-teal-500 text-sm mb-6">{matchedEmployee.department}</p>
                        
                        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs text-slate-400 uppercase font-bold">Vehicle Detected</span>
                                <span className={`text-xs px-2 py-1 rounded-full ${result?.type === 'car' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                    {result?.type?.toUpperCase() || 'UNKNOWN'}
                                </span>
                            </div>
                            <div className="text-2xl font-mono font-bold text-slate-700 tracking-wider">
                                {result?.plate || 'NO PLATE'}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => { setMatchedEmployee(null); setResult(null); }} className="flex-1 py-3 rounded-xl text-slate-500 font-medium hover:bg-slate-50">
                                Retake
                            </button>
                            <button onClick={handleSaveLog} className="flex-1 bg-teal-500 text-white py-3 rounded-xl shadow-lg shadow-teal-200 hover:bg-teal-600 transition flex items-center justify-center gap-2 font-medium">
                                <CheckCircle size={18} /> Confirm
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Not Found State */}
        {!scanning && !matchedEmployee && result?.plate && (
             <div className="w-full max-w-md bg-white p-6 rounded-3xl shadow-lg text-center animate-in fade-in">
                 <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                     <AlertCircle size={24} />
                 </div>
                 <h3 className="text-slate-800 font-semibold mb-2">Vehicle Not Found</h3>
                 <p className="text-slate-500 text-sm mb-6">Plate: {result.plate}</p>
                 <button onClick={() => setManualMode(true)} className="w-full bg-slate-800 text-white py-3 rounded-xl">Manual Search</button>
             </div>
        )}

      </main>
    </div>
  );
};

export default GuardScanner;
