import React, { useState, useEffect } from 'react';
import Flag from './Flag';

const ThirdPlaceSelection = ({ thirdPlaceTeams, selectedTeams, onSelectionChange }) => {
  const [selected, setSelected] = useState(selectedTeams);

  useEffect(() => {
    setSelected(selectedTeams);
  }, [selectedTeams]);

  const toggleTeam = (team) => {
    let newSelected;
    if (selected.find(t => t.name === team.name)) {
      newSelected = selected.filter(t => t.name !== team.name);
    } else {
      if (selected.length < 8) {
        newSelected = [...selected, team];
      } else {
        alert('You can only select 8 teams to advance!');
        return;
      }
    }
    setSelected(newSelected);
    onSelectionChange(newSelected);
  };

  const isSelected = (team) => {
    return selected.some(t => t.name === team.name);
  };

  const getRemainingSpots = () => 8 - selected.length;

  return (
    <div>
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 text-center">
        <h2 className="text-xl font-semibold text-gray-800 mb-1">
          Best Third-Place Teams
        </h2>
        <p className="text-gray-500 text-sm">
          Select <span className="font-bold text-gray-800">{getRemainingSpots()}</span> more teams to advance
        </p>
        <div className="mt-2 inline-flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-gray-200">
          <span className="text-sm font-medium text-gray-700">{selected.length}</span>
          <span className="text-gray-400">/</span>
          <span className="text-sm text-gray-500">8 selected</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {thirdPlaceTeams.map((team) => {
          const selectedFlag = isSelected(team);
          
          return (
            <div
              key={`${team.groupId}-${team.name}`}
              onClick={() => toggleTeam(team)}
              className={`p-3 rounded-xl cursor-pointer transition-all border ${
                selectedFlag
                  ? 'bg-gray-800 border-gray-800 text-white shadow-sm'
                  : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Flag flagUrl={team.flag} teamName={team.name} size="md" />
                <div className="flex-1">
                  <div className={`font-medium ${selectedFlag ? 'text-white' : 'text-gray-800'}`}>
                    {team.name}
                  </div>
                  <div className={`text-xs ${selectedFlag ? 'text-gray-300' : 'text-gray-400'}`}>
                    Group {team.groupId} • 3rd Place
                  </div>
                </div>
                {selectedFlag && (
                  <i className="fas fa-check-circle text-white text-sm"></i>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {thirdPlaceTeams.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-gray-500">
            Complete all group rankings to see third-place teams
          </p>
        </div>
      )}

      {selected.length === 8 && (
        <div className="mt-6 bg-gray-100 rounded-xl p-4 text-center border border-gray-200">
          <p className="text-gray-700 font-medium">
            ✓ All 8 third-place teams selected. Proceed to the knockout stage!
          </p>
        </div>
      )}
    </div>
  );
};

export default ThirdPlaceSelection;
