import React from 'react';
import { FileText, MapPin, Calendar, Activity } from 'lucide-react';

export default function CaseForm({ formData, setFormData, onAnalyze }) {

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">

      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText size={18} className="mr-2 text-blue-600" />
          Case Details
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Provide incident information for compliance analysis
        </p>
      </div>

      {/* Form Body */}
      <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">

        {/* Jurisdiction */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jurisdiction (State)
          </label>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="
                w-full pl-9 pr-3 py-2.5 text-sm
                border border-gray-300 rounded-md
                bg-white
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                transition
              "
            >
              <option value="FL">Florida (FL)</option>
              <option value="NY">New York (NY)</option>
              <option value="CA">California (CA)</option>
              <option value="TX">Texas (TX)</option>
              <option value="National">National (Federal)</option>
            </select>
          </div>
        </div>

        {/* Incident Year */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Incident Year
          </label>
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="number"
              name="incident_year"
              value={formData.incident_year}
              onChange={handleChange}
              className="
                w-full pl-9 pr-3 py-2.5 text-sm
                border border-gray-300 rounded-md
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              "
            />
          </div>
        </div>

        {/* Claim Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Claim Type
          </label>
          <div className="relative">
            <Activity size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              name="claim_type"
              value={formData.claim_type}
              onChange={handleChange}
              className="
                w-full pl-9 pr-3 py-2.5 text-sm
                border border-gray-300 rounded-md
                bg-white
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              "
            >
              <option value="Flood">Flood / Water Damage</option>
              <option value="Medical">Medical / Disability</option>
              <option value="Vehicle">Vehicle Collision</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Incident Description / Notes
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={6}
            placeholder="Describe the incident details, parties involved, and any relevant context..."
            className="
              w-full p-3 text-sm leading-relaxed
              border border-gray-300 rounded-md
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
              resize-none
            "
          />
        </div>
      </div>

      {/* Footer Action */}
      <div className="px-6 py-5 border-t border-gray-200 bg-gray-50">
        <button
          onClick={onAnalyze}
          className="
            w-full py-3 rounded-md
            bg-blue-600 text-white text-sm font-semibold
            hover:bg-blue-700
            active:scale-[0.98]
            transition
          "
        >
          Run Compliance Check
        </button>
        <p className="text-xs text-gray-400 text-center mt-2">
          Analysis runs using jurisdiction-specific policy rules
        </p>
      </div>
    </div>
  );
}
