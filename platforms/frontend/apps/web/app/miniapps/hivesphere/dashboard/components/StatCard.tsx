import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  name: string;
  value: string;
  change: string;
  icon: LucideIcon;
}

const StatCard = ({ name, value, change, icon: IconComponent }: StatCardProps) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-gray-500 text-sm">{name}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          <p className="text-green-500 text-xs mt-1">{change}</p>
        </div>
        <div className="p-3 bg-blue-100 rounded-lg">
          <IconComponent className="w-6 h-6 text-blue-600" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;