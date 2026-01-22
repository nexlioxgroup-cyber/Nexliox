import { Users, TrendingUp } from 'lucide-react';

interface SidebarProps {
  popularCommunities?: { name: string; members: number }[];
  trendingTopics?: string[];
}

const Sidebar = ({ 
  popularCommunities = [
    { name: 'r/reactjs', members: 245000 },
    { name: 'r/webdev', members: 189000 },
    { name: 'r/programming', members: 312000 },
    { name: 'r/nextjs', members: 156000 },
    { name: 'r/typescript', members: 203000 },
  ],
  trendingTopics = [
    'AI breakthrough',
    'New JavaScript framework',
    'Quantum computing',
    'Space exploration',
    'Renewable energy',
  ]
}: SidebarProps) => {
  return (
    <aside className="w-80 ml-6 mt-4 hidden lg:block">
      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <h3 className="font-bold text-gray-900 mb-3">Popular Communities</h3>
        <div className="space-y-3">
          {popularCommunities.map((community, index) => (
            <div key={community.name} className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center mr-2">
                  <Users className="h-4 w-4 text-gray-600" />
                </div>
                <span className="font-medium text-gray-900">{community.name}</span>
              </div>
              <span className="text-xs text-gray-500">{Math.round(community.members / 1000)}k</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-bold text-gray-900 mb-3">Trending Today</h3>
        <div className="space-y-3">
          {trendingTopics.map((topic, index) => (
            <div key={topic} className="flex items-center">
              <TrendingUp className="h-4 w-4 text-red-500 mr-2" />
              <span className="text-sm text-gray-900">{topic}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;