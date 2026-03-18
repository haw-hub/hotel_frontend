import React from 'react';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: string | React.ReactNode;
  color?: string;
  prefix?: string;
  suffix?: string;
  onClick?: () => void;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = '#4CAF50',
  prefix = '',
  suffix = '',
  onClick,
  className
}) => {
  return (
    <div 
      className={cn(
        "card hover:shadow-lg transition-shadow duration-300 cursor-pointer",
        className
      )}
      style={{ borderLeftColor: color }}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
          <p className="text-2xl font-bold text-gray-800">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
          </p>
        </div>
        {icon && (
          <div className="text-3xl" style={{ color }}>
            {typeof icon === 'string' ? icon : icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;