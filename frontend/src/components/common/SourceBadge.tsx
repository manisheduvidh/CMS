/**
 * Real-Time Multi-Device CRM Lead Management
 * SourceBadge.tsx - Social Media vs Web/Call Visual Indicator
 */

import React from 'react';
import { LeadSource } from '../../types/crm';
import { Share2, PhoneCall } from 'lucide-react';

interface SourceBadgeProps {
  source: LeadSource;
  className?: string;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ source, className = '' }) => {
  const isSocial = source === 'Social Media';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${
        isSocial
          ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-800'
          : 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800'
      } ${className}`}
    >
      {isSocial ? (
        <Share2 className="w-3 h-3 text-pink-600 dark:text-pink-400" />
      ) : (
        <PhoneCall className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
      )}
      <span>{source}</span>
    </span>
  );
};
