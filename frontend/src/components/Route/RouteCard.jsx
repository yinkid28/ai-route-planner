import { Leaf, Zap, Train, Plane, Clock, Info } from 'lucide-react';

const RouteCard = ({ data }) => {
  const isGreen = data.sustainability_rating === "Green Choice";
  
  return (
    <div className={`my-4 p-4 rounded-xl border-2 transition-all ${
      isGreen ? 'border-green-500 bg-green-50' : 'border-blue-500 bg-blue-50'
    }`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          {data.mode === 'TRAIN' ? <Train className="text-blue-600" /> : <Plane className="text-blue-600" />}
          <h3 className="font-bold text-lg">{data.mode} to {data.destination}</h3>
        </div>
        {isGreen && (
          <span className="flex items-center gap-1 bg-green-600 text-white text-xs px-2 py-1 rounded-full">
            <Leaf size={12} /> Green Choice
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <Clock size={16} /> <span>{data.duration || 'Estimated Time'}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Zap size={16} /> <span>{data.total_co2_kg} kg CO2</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200 flex items-start gap-2 text-xs text-gray-500 italic">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>{data.insight}</p>
      </div>
    </div>
  );
};