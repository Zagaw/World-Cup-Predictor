import React, { useState, useEffect } from 'react';
import Flag from './Flag';

const GroupStage = ({ groupsData, groupRankings, onRankingChange }) => {
  const [localRankings, setLocalRankings] = useState(groupRankings);

  useEffect(() => {
    setLocalRankings(groupRankings);
  }, [groupRankings]);

  const selectTeamForPosition = (groupId, team, position) => {
    const currentRankings = [...(localRankings[groupId] || [])];
    
    if (currentRankings.includes(team.name)) {
      alert(`${team.name} has already been ranked!`);
      return;
    }
    
    if (currentRankings[position]) {
      alert(`Position ${position + 1} is already filled!`);
      return;
    }
    
    const newRankings = [...currentRankings];
    newRankings[position] = team.name;
    
    const newLocalRankings = {
      ...localRankings,
      [groupId]: newRankings
    };
    
    setLocalRankings(newLocalRankings);
    onRankingChange(groupId, newRankings);
  };

  const resetGroup = (groupId) => {
    const newLocalRankings = {
      ...localRankings,
      [groupId]: []
    };
    setLocalRankings(newLocalRankings);
    onRankingChange(groupId, []);
  };

  // Position labels - minimal
  const positionLabels = ['🥇 1st', '🥈 2nd', '🥉 3rd', '❌ 4th'];

  const getNextPositionToFill = (groupId) => {
    const rankings = localRankings[groupId] || [];
    return rankings.length;
  };

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {Object.entries(groupsData).map(([groupId, teams]) => {
          const rankings = localRankings[groupId] || [];
          const selectedTeamNames = rankings;
          const unselectedTeams = teams.filter(team => !selectedTeamNames.includes(team.name));
          const nextPosition = getNextPositionToFill(groupId);
          const isComplete = rankings.length === 4;
          
          return (
            <div key={groupId} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Group Header */}
              <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-800">Group {groupId}</h2>
                  {!isComplete && (
                    <div className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                      Pick {nextPosition + 1}{nextPosition === 0 ? 'st' : nextPosition === 1 ? 'nd' : nextPosition === 2 ? 'rd' : 'th'}
                    </div>
                  )}
                  {isComplete && (
                    <button
                      onClick={() => resetGroup(groupId)}
                      className="text-xs text-red-500 hover:text-red-700 transition"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              
              {/* Ranking Slots Section - Minimal design */}
              <div className="p-3 bg-gray-50 border-b border-gray-100">
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((position) => {
                    const teamName = rankings[position];
                    const team = teamName ? teams.find(t => t.name === teamName) : null;
                    const isFilled = !!team;
                    const isNextToFill = !isFilled && position === rankings.length;
                    
                    return (
                      <div
                        key={position}
                        className={`rounded-lg p-2 text-center transition-all ${
                          isFilled
                            ? position === 0
                              ? 'bg-gray-800 text-white'
                              : position === 1
                              ? 'bg-gray-600 text-white'
                              : position === 2
                              ? 'bg-amber-500 text-white'
                              : 'bg-gray-300 text-gray-600'
                            : isNextToFill
                            ? 'bg-blue-50 border-2 border-dashed border-blue-300'
                            : 'bg-gray-100 border border-gray-200'
                        }`}
                      >
                        <div className="text-xs font-medium mb-1">{positionLabels[position]}</div>
                        {team ? (
                          <div className="flex flex-col items-center gap-1">
                            <Flag flagUrl={team.flag} teamName={team.name} size="sm" />
                            <span className="text-xs font-medium truncate max-w-[80px]">{team.name}</span>
                            {rankings[rankings.length - 1] === team.name && (
                              <button
                                onClick={() => {
                                  const newRankings = rankings.filter((_, idx) => idx !== position);
                                  const newLocalRankings = {
                                    ...localRankings,
                                    [groupId]: newRankings
                                  };
                                  setLocalRankings(newLocalRankings);
                                  onRankingChange(groupId, newRankings);
                                }}
                                className="text-[10px] text-red-400 hover:text-red-600 mt-0.5"
                              >
                                undo
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-[10px] text-gray-400 py-2">
                            {isNextToFill ? 'click team ↓' : '—'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Available Teams Section */}
              <div className="p-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Available Teams
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {unselectedTeams.map((team) => (
                    <button
                      key={team.name}
                      onClick={() => selectTeamForPosition(groupId, team, rankings.length)}
                      disabled={isComplete}
                      className={`p-2 rounded-lg border transition-all text-left flex items-center gap-2 ${
                        isComplete
                          ? 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-50'
                          : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 cursor-pointer'
                      }`}
                    >
                      <Flag flagUrl={team.flag} teamName={team.name} size="sm" />
                      <span className="text-sm font-medium text-gray-700 truncate">{team.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="px-3 pb-3">
                <div className="bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-gray-700 h-1.5 transition-all duration-300"
                    style={{ width: `${(rankings.length / 4) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 text-center">
                  {rankings.length}/4 ranked
                </p>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Instructions - Minimal */}
      <div className="mt-6 bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
        <p className="text-xs text-gray-500">
          💡 Click teams in order: 1st → 2nd → 3rd → 4th. Only the most recent pick can be undone.
        </p>
      </div>
    </div>
  );
};

export default GroupStage;