import { LucideIcon } from 'lucide-react';

interface EventItemProps {
  icon: LucideIcon;
  iconColor: string;
  bgColor: string;
  title: string;
  time: string;
}

const EventItem = ({ icon: IconComponent, iconColor, bgColor, title, time }: EventItemProps) => {
  return (
    <div className="flex items-center">
      <div className={`p-1.5 ${bgColor} rounded-full mr-3`}>
        <IconComponent className={`w-3 h-3 ${iconColor}`} />
      </div>
      <div>
        <p className="text-sm">{title}</p>
        <p className="text-gray-400 text-xs mt-1">{time}</p>
      </div>
    </div>
  );
};

export default EventItem;