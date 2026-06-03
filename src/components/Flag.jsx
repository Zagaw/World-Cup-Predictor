import React from 'react';

const Flag = ({ flagUrl, teamName, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-7 h-5',
    md: 'w-9 h-6',
    lg: 'w-11 h-8',
    xl: 'w-16 h-12'
  };

  return (
    <img
      src={flagUrl}
      alt={`${teamName} flag`}
      className={`${sizeClasses[size]} object-cover rounded shadow-sm inline-block`}
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = 'https://flagcdn.com/w320/un.png';
      }}
    />
  );
};

export default Flag;