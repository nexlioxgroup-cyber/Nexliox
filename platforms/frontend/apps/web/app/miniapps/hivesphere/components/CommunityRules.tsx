'use client';

import React from 'react';
import { CommunityRule } from '../types';
import { AlertCircle } from 'lucide-react';

interface CommunityRulesProps {
  rules: CommunityRule[];
  variant?: 'sidebar' | 'full';
}

export const CommunityRules: React.FC<CommunityRulesProps> = ({
  rules,
  variant = 'sidebar',
}) => {
  const [expandedRule, setExpandedRule] = React.useState<string | null>(null);

  if (rules.length === 0) {
    return null;
  }

  if (variant === 'full') {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-blue-500" />
          Community Rules
        </h2>
        <ol className="space-y-4">
          {rules.map((rule) => (
            <li key={rule.id} className="border-b border-gray-100 dark:border-gray-800 pb-4 last:border-0 last:pb-0">
              <h3 className="font-medium text-gray-900 dark:text-gray-100">
                {rule.order}. {rule.title}
              </h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {rule.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // Sidebar variant (collapsible)
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 p-3 border-b border-gray-200 dark:border-gray-700">
        h/ Rules
      </h3>
      <ol className="divide-y divide-gray-100 dark:divide-gray-800">
        {rules.map((rule) => (
          <li key={rule.id}>
            <button
              onClick={() =>
                setExpandedRule(expandedRule === rule.id ? null : rule.id)
              }
              className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium text-gray-500">
                  {rule.order}.
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {rule.title}
                  </span>
                  {expandedRule === rule.id && (
                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                      {rule.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default CommunityRules;
