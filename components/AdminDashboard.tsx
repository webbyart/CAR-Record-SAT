import React, { useState, useEffect } from 'react';
import { supabase, isMockMode } from '../services/supabaseClient';
import { Employee, VehicleType, AccessLog } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Users, Car, FileText, Plus, Search, Trash2, Edit } from 'lucide-react';

// Pastel Colors for Charts
const COLORS = ['#5eead4', '#93c5fd', '#c4b5fd', '#fda4af']; // Teal, Blue, Violet, Rose

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'employees' | 'reports'>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [logs, setLogs] = useState<AccessLog[]>([]);

  // Mock data loader or Supabase loader
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // In a real scenario, use supabase.from('employees').select('*, vehicles(*)')
    // Mocking for UI demonstration
    const mockEmployees: Employee[] = [
      { id: '1', employee_code: 'E001', first_name: 'Somchai', last_name: 'Dee', department: 'Sales', position: 'Manager', vehicles: [{ id: 'v1', employee_id: '1', plate_number: '1ABC123', vehicle_type: VehicleType.CAR, model_color: 'White Toyota' }] },
      { id: '2', employee_code: 'E002', first_name: 'Somsri', last_name: 'Jai', department: 'HR', position: 'Officer', vehicles: [{ id: 'v2', employee_id: '2', plate_number: '9XYZ888', vehicle_type: VehicleType.MOTORBIKE, model_color: 'Red Honda' }] },
    ];
    setEmployees(mockEmployees);

    const mockLogs: AccessLog[] = [
        { id: 'l1', employee_id: '1', transport_method: VehicleType.CAR, check_in_time: '2025-10-15T08:00:00Z' },
        { id: 'l2', employee_id: '1', transport_method: VehicleType.MOTORBIKE, check_in_time: '2025-10-16T08:00:00Z' },
        { id: 'l3', employee_id: '2', transport_method: VehicleType.MOTORBIKE, check_in_time: '2025-10-15T08:15:00Z' },
    ];
    setLogs(mockLogs);
  };

  const calculateAllowance = (employeeId: string) => {
    // Logic: If driving specific type < 80%, calculate as that type.
    // Simplifying for display: Count days per type.
    const empLogs = logs.filter(l => l.employee_id === employeeId);
    const carDays = empLogs.filter(l => l.transport_method === VehicleType.CAR).length;
    const bikeDays = empLogs.filter(l => l.transport_method === VehicleType.MOTORBIKE).length;
    const winDays = empLogs.filter(l => l.transport_method === VehicleType.TAXI_WIN).length;
    const total = carDays + bikeDays + winDays;
    
    // The "80% Rule" Logic Implementation
    // "Mr. A drove Motorbike 17 days, Car 13 days -> Calculate as Motorbike"
    // Interpretation: The MAJORITY type or verify 80% threshold for Car allowance.
    
    let verdict = "Standard Mix";
    if (total > 0) {
        if (carDays / total >= 0.8) verdict = "Full Car Allowance";
        else if (bikeDays > carDays) verdict = "Motorbike Rate (Mixed Use)";
        else verdict = "Mixed Rate (Actuals)";
    }

    return { carDays, bikeDays, winDays, total, verdict };
  };

  const renderDashboard = () => {
    const data = [
      { name: 'Car', value: logs.filter(l => l.transport_method === VehicleType.CAR).length },
      { name: 'Bike', value: logs.filter(l => l.transport_method === VehicleType.MOTORBIKE).length },
      { name: 'Win/Taxi', value: logs.filter(l => l.transport_method === VehicleType.TAXI_WIN).length },
    ];

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-6 bg-gradient-to-br from-teal-100 to-cyan-50 rounded-3xl shadow-sm border border-white">
            <h3 className="text-teal-800 text-sm font-semibold uppercase tracking-wider">Total Entries</h3>
            <p className="text-4xl font-light text-slate-800 mt-2">{logs.length}</p>
          </div>
          <div className="p-6 bg-gradient-to-br from-blue-100 to-indigo-50 rounded-3xl shadow-sm border border-white">
            <h3 className="text-blue-800 text-sm font-semibold uppercase tracking-wider">Cars Today</h3>
            <p className="text-4xl font-light text-slate-800 mt-2">{data[0].value}</p>
          </div>
          <div className="p-6 bg-gradient-to-br from-rose-100 to-orange-50 rounded-3xl shadow-sm border border-white">
            <h3 className="text-rose-800 text-sm font-semibold uppercase tracking-wider">Bikes Today</h3>
            <p className="text-4xl font-light text-slate-800 mt-2">{data[1].value}</p>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-sm border border-white h-80">
          <h3 className="text-slate-600 mb-4 font-medium">Vehicle Distribution</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderEmployees = () => (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl text-slate-700 font-light">Employee Directory</h2>
        <button className="bg-teal-400 text-white px-4 py-2 rounded-full hover:bg-teal-500 transition shadow-lg shadow-teal-200 flex items-center gap-2">
            <Plus size={18} /> Add New
        </button>
      </div>
      
      <div className="space-y-3">
        {employees.map(emp => (
            <div key={emp.id} className="bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-white shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden">
                        <img src={emp.photo_url || `https://ui-avatars.com/api/?name=${emp.first_name}+${emp.last_name}&background=c4b5fd&color=fff`} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-slate-800">{emp.first_name} {emp.last_name}</h4>
                        <p className="text-xs text-slate-500">{emp.position} • {emp.department}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-500"><Edit size={18} /></button>
                    <button className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                </div>
            </div>
        ))}
      </div>
    </div>
  );

  const renderReports = () => (
      <div className="space-y-4 animate-in fade-in duration-500">
          <h2 className="text-xl text-slate-700 font-light mb-4">Monthly Allowance Report</h2>
          <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600">
                  <thead className="text-xs text-slate-400 uppercase bg-slate-50/50">
                      <tr>
                          <th className="px-6 py-3 rounded-l-lg">Employee</th>
                          <th className="px-6 py-3">Car Days</th>
                          <th className="px-6 py-3">Bike Days</th>
                          <th className="px-6 py-3">Result</th>
                          <th className="px-6 py-3 rounded-r-lg">Actions</th>
                      </tr>
                  </thead>
                  <tbody>
                      {employees.map(emp => {
                          const stats = calculateAllowance(emp.id);
                          return (
                            <tr key={emp.id} className="bg-white/40 border-b border-slate-100 hover:bg-white/60 transition">
                                <td className="px-6 py-4 font-medium text-slate-900">{emp.first_name} {emp.last_name}</td>
                                <td className="px-6 py-4">{stats.carDays}</td>
                                <td className="px-6 py-4">{stats.bikeDays}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs ${stats.verdict.includes('Car') ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                        {stats.verdict}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-teal-500 cursor-pointer">Export</td>
                            </tr>
                          );
                      })}
                  </tbody>
              </table>
          </div>
      </div>
  );

  return (
    <div className="min-h-screen bg-[#f0fdfa]">
      {/* Navbar */}
      <nav className="fixed bottom-0 md:top-0 md:bottom-auto w-full bg-white/80 backdrop-blur-xl border-t md:border-b md:border-t-0 border-slate-200 z-50 h-16 md:h-20 flex items-center justify-between px-6 shadow-sm">
        <div className="hidden md:flex items-center gap-2">
            <div className="w-8 h-8 bg-teal-400 rounded-lg flex items-center justify-center text-white font-bold">V</div>
            <span className="font-semibold text-slate-700 text-lg tracking-tight">VACS Elite</span>
        </div>
        
        <div className="flex items-center justify-around w-full md:w-auto md:gap-8">
            <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col md:flex-row items-center gap-1 ${activeTab === 'dashboard' ? 'text-teal-500' : 'text-slate-400'}`}>
                <Users size={20} />
                <span className="text-[10px] md:text-sm">Dashboard</span>
            </button>
            <button onClick={() => setActiveTab('employees')} className={`flex flex-col md:flex-row items-center gap-1 ${activeTab === 'employees' ? 'text-teal-500' : 'text-slate-400'}`}>
                <Car size={20} />
                <span className="text-[10px] md:text-sm">Employees</span>
            </button>
            <button onClick={() => setActiveTab('reports')} className={`flex flex-col md:flex-row items-center gap-1 ${activeTab === 'reports' ? 'text-teal-500' : 'text-slate-400'}`}>
                <FileText size={20} />
                <span className="text-[10px] md:text-sm">Reports</span>
            </button>
        </div>

        <button onClick={onLogout} className="hidden md:block text-slate-400 hover:text-slate-600 text-sm">Logout</button>
      </nav>

      {/* Content */}
      <main className="pt-6 pb-24 md:pt-28 md:pb-12 px-4 md:px-8 max-w-6xl mx-auto">
        <header className="mb-8 md:hidden flex justify-between items-center">
            <h1 className="text-2xl font-light text-slate-800">Hello, <span className="font-semibold">Admin</span></h1>
            <button onClick={onLogout} className="text-xs text-slate-400 border border-slate-200 px-3 py-1 rounded-full">Sign Out</button>
        </header>
        
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'employees' && renderEmployees()}
        {activeTab === 'reports' && renderReports()}
      </main>
    </div>
  );
};

export default AdminDashboard;
