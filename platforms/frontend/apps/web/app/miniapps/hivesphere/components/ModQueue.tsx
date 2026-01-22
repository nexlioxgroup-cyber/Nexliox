'use client';

import React, { useState } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  Trash2, 
  Check, 
  X, 
  Flag,
  Clock,
  User,
  MessageSquare,
  MoreHorizontal,
  ChevronDown
} from 'lucide-react';
import { Report, Post, Comment } from '../types';
import { getTimeAgo } from '../utils';

interface ModQueueProps {
  communityId: string;
  reports: Report[];
  onAction?: (reportId: string, action: 'approve' | 'remove' | 'ignore') => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
}

export const ModQueue: React.FC<ModQueueProps> = ({
  communityId,
  reports,
  onAction,
  onLoadMore,
  hasMore,
  isLoading,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('pending');
  const [expandedReports, setExpandedReports] = useState<Set<string>>(new Set());
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const filteredReports = reports.filter((report) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return report.status === 'pending';
    if (filter === 'resolved') return report.status !== 'pending';
    return true;
  });

  const toggleExpanded = (reportId: string) => {
    setExpandedReports((prev) => {
      const next = new Set(prev);
      if (next.has(reportId)) {
        next.delete(reportId);
      } else {
        next.add(reportId);
      }
      return next;
    });
  };

  const handleAction = async (reportId: string, action: 'approve' | 'remove' | 'ignore') => {
    setProcessingIds((prev) => new Set(Array.from(prev).concat(reportId)));

    try {
      const response = await fetch(`/api/v1/communities/${communityId}/reports/${reportId}/${action}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} report`);
      }

      onAction?.(reportId, action);
    } catch (error) {
      console.error(`Failed to ${action} report:`, error);
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(reportId);
        return next;
      });
    }
  };

  const getReportTypeIcon = (targetType: Report['targetType']) => {
    switch (targetType) {
      case 'post':
        return <Flag className="w-4 h-4" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4" />;
      case 'user':
        return <User className="w-4 h-4" />;
    }
  };

  const getReasonLabel = (reason: Report['reason']) => {
    const labels: Record<Report['reason'], string> = {
      spam: 'Spam',
      harassment: 'Harassment',
      hate_speech: 'Hate Speech',
      violence: 'Violence',
      misinformation: 'Misinformation',
      nsfw: 'NSFW Content',
      self_harm: 'Self-Harm',
      other: 'Other',
    };
    return labels[reason];
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-orange-500" />
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Mod Queue
          </h2>
          {filter === 'pending' && (
            <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-medium">
              {filteredReports.length}
            </span>
          )}
        </div>

        {/* Filter */}
        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="appearance-none pl-3 pr-8 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
          >
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="all">All</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Reports list */}
      {filteredReports.length === 0 ? (
        <div className="p-8 text-center">
          <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">
            {filter === 'pending'
              ? 'No pending reports. Great job!'
              : 'No reports found.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {filteredReports.map((report) => {
            const isExpanded = expandedReports.has(report.id);
            const isProcessing = processingIds.has(report.id);

            return (
              <div
                key={report.id}
                className={`p-4 ${
                  report.status !== 'pending' ? 'opacity-60' : ''
                }`}
              >
                {/* Report header */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                    {getReportTypeIcon(report.targetType)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        Reported {report.targetType}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium">
                        {getReasonLabel(report.reason)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{getTimeAgo(report.createdAt)}</span>
                      <span>•</span>
                      <span>by u/{report.reporterUsername}</span>
                    </div>

                    {report.description && (
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        &ldquo;{report.description}&rdquo;
                      </p>
                    )}

                    {/* Preview of reported content */}
                    {isExpanded && report.targetPreview && (
                      <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-5">
                          {report.targetPreview}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                      {report.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => handleAction(report.id, 'remove')}
                            disabled={isProcessing}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50 disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                          <button
                            onClick={() => handleAction(report.id, 'approve')}
                            disabled={isProcessing}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium hover:bg-green-200 dark:hover:bg-green-900/50 disabled:opacity-50"
                          >
                            <Check className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleAction(report.id, 'ignore')}
                            disabled={isProcessing}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50"
                          >
                            <X className="w-4 h-4" />
                            Ignore
                          </button>
                        </>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {report.status === 'resolved' ? 'Resolved' : 'Ignored'} by mod
                        </span>
                      )}

                      <button
                        onClick={() => toggleExpanded(report.id)}
                        className="ml-auto p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load more */}
      {hasMore && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onLoadMore}
            disabled={isLoading}
            className="w-full py-2 text-sm text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Load more reports'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ModQueue;
