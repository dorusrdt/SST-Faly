import { Shield, AlertTriangle, Award } from "lucide-react";

export default function StatsCard({ label, value, icon, bg, progress, badge, badgeColor }) {

  return (
        <div
          className={`${bg} p-6 rounded-2xl shadow-md transition hover:shadow-lg flex flex-1 flex-col justify-between`}
        >
          <div className="flex items-center justify-between mb-3 md:flex-col gap-2 flex-row lg:flex-row">
            {icon}
            <span
              className={`whitespace-nowrap px-3 py-1 text-xs text-center rounded-full shadow-sm ${badgeColor}`}
            >
              {badge}
            </span>
          </div>
          <p className="text-sm text-gray-700 font-medium">{label}</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-1">{value}</p>

          {progress !== null && (
            <div className="mt-4">
              <div className="w-full bg-gray-300 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-green-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
  );
}
