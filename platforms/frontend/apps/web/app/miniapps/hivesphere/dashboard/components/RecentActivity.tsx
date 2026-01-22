import { Activity } from 'lucide-react';

interface ActivityItem {
  id: number;
  user: string;
  action: string;
  time: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

const RecentActivity = ({ activities }: RecentActivityProps) => {
  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start border-b border-gray-100 pb-4 last:border-0 last:pb-0">
          <div className="p-2 bg-gray-100 rounded-full mr-3">
            <Activity className="w-4 h-4 text-gray-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium">{activity.user}</p>
            <p className="text-gray-600 text-sm">{activity.action}</p>
            <p className="text-gray-400 text-xs mt-1">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentActivity;