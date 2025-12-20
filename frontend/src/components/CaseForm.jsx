import React from 'react';
import { FileText, MapPin, Calendar, Activity } from 'lucide-react';

export default function CaseForm({ formData, setFormData, onAnalyze }) {
  
  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    
    // "Just-in-Time" Trigger:
    // We could trigger AI immediately here, or wait for the button.
    // For a hackathon, a "Check Compliance" button is safer/clearer.
  };

  return (
    <div className="bg-white p-6 shadow-md border-r border-gray-200 h-full flex flex-col z-10 relative">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
        <FileText className="mr-2 text-blue-600" /> Case Details
      </h2>

      <div className="space-y-5 flex-1 overflow-y-auto">
        
        {/* State Selection */}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center">
            <MapPin size={14} className="mr-1" /> Jurisdiction (State)
          </label>
          <select 
            name="state" 
            value={formData.state}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
          >
            <option value="FL">Florida (FL)</option>
            <option value="NY">New York (NY)</option>
            <option value="CA">California (CA)</option>
            <option value="TX">Texas (TX)</option>
            <option value="National">National (Federal)</option>
          </select>
        </div>

        {/* Incident Date (Time Machine) */}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center">
            <Calendar size={14} className="mr-1" /> Incident Year
          </label>
          <input 
            type="number" 
            name="incident_year" 
            value={formData.incident_year}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Claim Type */}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 flex items-center">
            <Activity size={14} className="mr-1" /> Claim Type
          </label>
          <select 
            name="claim_type" 
            value={formData.claim_type}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="Flood">Flood / Water Damage</option>
            <option value="Medical">Medical / Disability</option>
            <option value="Vehicle">Vehicle Collision</option>
          </select>
        </div>

        {/* Description (The Rich Context) */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Incident Description / Notes
          </label>
          <textarea 
            name="description" 
            value={formData.description}
            onChange={handleChange}
            rows={6}
            className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm leading-relaxed"
            placeholder="Describe the incident details here..."
          />
        </div>
      </div>

      {/* The "Proactive" Trigger */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <button 
          onClick={onAnalyze}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded shadow-lg transform active:scale-95 transition flex items-center justify-center"
        >
          <span>Run Compliance Check</span>
        </button>
        <p className="text-xs text-center text-gray-400 mt-2">
          "Just-in-Time" analysis enabled
        </p>
      </div>
    </div>
  );
}