import React, { useState, useEffect } from 'react';
import GroupStage from './components/GroupStage';
import ThirdPlaceSelection from './components/ThirdPlaceSelection';
import KnockoutBracket from './components/KnockoutBracket';

// Team data with flags (using flagcdn.com for reliable flag images)
const groupsData = {
  A: [
    { name: "Mexico", flag: "https://flagcdn.com/w320/mx.png" },
    { name: "South Africa", flag: "https://flagcdn.com/w320/za.png" },
    { name: "South Korea", flag: "https://flagcdn.com/w320/kr.png" },
    { name: "Czech Republic", flag: "https://flagcdn.com/w320/cz.png" }
  ],
  B: [
    { name: "Canada", flag: "https://flagcdn.com/w320/ca.png" },
    { name: "Bosnia & Herzegovina", flag: "https://flagcdn.com/w320/ba.png" },
    { name: "Qatar", flag: "https://flagcdn.com/w320/qa.png" },
    { name: "Switzerland", flag: "https://flagcdn.com/w320/ch.png" }
  ],
  C: [
    { name: "Brazil", flag: "https://flagcdn.com/w320/br.png" },
    { name: "Morocco", flag: "https://flagcdn.com/w320/ma.png" },
    { name: "Haiti", flag: "https://flagcdn.com/w320/ht.png" },
    { name: "Scotland", flag: "https://flagcdn.com/w320/gb-sct.png" }
  ],
  D: [
    { name: "United States", flag: "https://flagcdn.com/w320/us.png" },
    { name: "Paraguay", flag: "https://flagcdn.com/w320/py.png" },
    { name: "Australia", flag: "https://flagcdn.com/w320/au.png" },
    { name: "Türkiye", flag: "https://flagcdn.com/w320/tr.png" }
  ],
  E: [
    { name: "Germany", flag: "https://flagcdn.com/w320/de.png" },
    { name: "Curaçao", flag: "https://flagcdn.com/w320/cw.png" },
    { name: "Ivory Coast", flag: "https://flagcdn.com/w320/ci.png" },
    { name: "Ecuador", flag: "https://flagcdn.com/w320/ec.png" }
  ],
  F: [
    { name: "Netherlands", flag: "https://flagcdn.com/w320/nl.png" },
    { name: "Japan", flag: "https://flagcdn.com/w320/jp.png" },
    { name: "Sweden", flag: "https://flagcdn.com/w320/se.png" },
    { name: "Tunisia", flag: "https://flagcdn.com/w320/tn.png" }
  ],
  G: [
    { name: "Belgium", flag: "https://flagcdn.com/w320/be.png" },
    { name: "Egypt", flag: "https://flagcdn.com/w320/eg.png" },
    { name: "Iran", flag: "https://flagcdn.com/w320/ir.png" },
    { name: "New Zealand", flag: "https://flagcdn.com/w320/nz.png" }
  ],
  H: [
    { name: "Spain", flag: "https://flagcdn.com/w320/es.png" },
    { name: "Cape Verde", flag: "https://flagcdn.com/w320/cv.png" },
    { name: "Saudi Arabia", flag: "https://flagcdn.com/w320/sa.png" },
    { name: "Uruguay", flag: "https://flagcdn.com/w320/uy.png" }
  ],
  I: [
    { name: "France", flag: "https://flagcdn.com/w320/fr.png" },
    { name: "Senegal", flag: "https://flagcdn.com/w320/sn.png" },
    { name: "Iraq", flag: "https://flagcdn.com/w320/iq.png" },
    { name: "Norway", flag: "https://flagcdn.com/w320/no.png" }
  ],
  J: [
    { name: "Argentina", flag: "https://flagcdn.com/w320/ar.png" },
    { name: "Algeria", flag: "https://flagcdn.com/w320/dz.png" },
    { name: "Austria", flag: "https://flagcdn.com/w320/at.png" },
    { name: "Jordan", flag: "https://flagcdn.com/w320/jo.png" }
  ],
  K: [
    { name: "Portugal", flag: "https://flagcdn.com/w320/pt.png" },
    { name: "DR Congo", flag: "https://flagcdn.com/w320/cd.png" },
    { name: "Uzbekistan", flag: "https://flagcdn.com/w320/uz.png" },
    { name: "Colombia", flag: "https://flagcdn.com/w320/co.png" }
  ],
  L: [
    { name: "England", flag: "https://flagcdn.com/w320/gb-eng.png" },
    { name: "Croatia", flag: "https://flagcdn.com/w320/hr.png" },
    { name: "Ghana", flag: "https://flagcdn.com/w320/gh.png" },
    { name: "Panama", flag: "https://flagcdn.com/w320/pa.png" }
  ]
};

function App() {
  const [currentStep, setCurrentStep] = useState('groups');
  const [groupRankings, setGroupRankings] = useState({});
  const [selectedThirdPlaceTeams, setSelectedThirdPlaceTeams] = useState([]);
  const [knockoutWinners, setKnockoutWinners] = useState({});

  // Load saved data from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('worldcup2026_predictor');
    if (saved) {
      const data = JSON.parse(saved);
      setGroupRankings(data.groupRankings || {});
      setSelectedThirdPlaceTeams(data.selectedThirdPlaceTeams || []);
      setKnockoutWinners(data.knockoutWinners || {});
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    const data = {
      groupRankings,
      selectedThirdPlaceTeams,
      knockoutWinners
    };
    localStorage.setItem('worldcup2026_predictor', JSON.stringify(data));
  }, [groupRankings, selectedThirdPlaceTeams, knockoutWinners]);

  const handleRankingChange = (groupId, rankings) => {
    setGroupRankings(prev => ({
      ...prev,
      [groupId]: rankings
    }));
  };

  const handleThirdPlaceSelection = (teams) => {
    setSelectedThirdPlaceTeams(teams);
  };

  const handleKnockoutWinner = (matchId, winner) => {
    setKnockoutWinners(prev => ({
      ...prev,
      [matchId]: winner
    }));
  };

  // Get all third-place teams from groups
  const getThirdPlaceTeams = () => {
    const thirdPlaceTeams = [];
    Object.keys(groupsData).forEach(groupId => {
      const rankings = groupRankings[groupId];
      if (rankings && rankings.length === 4) {
        const thirdPlaceTeamName = rankings[2];
        const teamData = groupsData[groupId].find(t => t.name === thirdPlaceTeamName);
        if (teamData) {
          thirdPlaceTeams.push({
            ...teamData,
            groupId,
            originalGroup: groupId
          });
        }
      }
    });
    return thirdPlaceTeams;
  };

  const getAdvancedTeams = () => {
    const advancedTeams = [];
    
    // Add group winners (1st place) and runners-up (2nd place)
    Object.keys(groupsData).forEach(groupId => {
      const rankings = groupRankings[groupId];
      if (rankings && rankings.length >= 2) {
        const winner = groupsData[groupId].find(t => t.name === rankings[0]);
        const runnerUp = groupsData[groupId].find(t => t.name === rankings[1]);
        if (winner) advancedTeams.push({ ...winner, groupId, seed: 'winner', originalGroup: groupId });
        if (runnerUp) advancedTeams.push({ ...runnerUp, groupId, seed: 'runner', originalGroup: groupId });
      }
    });
    
    // Add selected third-place teams
    selectedThirdPlaceTeams.forEach(team => {
      advancedTeams.push({ ...team, seed: 'third' });
    });
    
    return advancedTeams;
  };

  const allGroupsComplete = () => {
    return Object.keys(groupsData).every(groupId => 
      groupRankings[groupId] && groupRankings[groupId].length === 4
    );
  };

  const thirdPlaceComplete = () => {
    return selectedThirdPlaceTeams.length === 8;
  };

  // Navigation handlers with scroll to top
  const goToGroups = () => {
    setCurrentStep('groups');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToThirdPlace = () => {
    if (allGroupsComplete()) {
      setCurrentStep('thirdplace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToKnockout = () => {
    if (thirdPlaceComplete()) {
      setCurrentStep('knockout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Clean and minimal */}
      <div className="bg-white border-b border-gray-200 py-5 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-1">
            🏆 World Cup 2026 Predictor
          </h1>
          <p className="text-center text-gray-500 text-xs md:text-sm">
            Rank teams, select best third-place, then predict the knockout winner
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Top Navigation - Hidden on mobile, shown on desktop as secondary */}
        <div className="hidden md:flex justify-center gap-3 mb-8 flex-wrap">
          <button
            onClick={goToGroups}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              currentStep === 'groups'
                ? 'bg-gray-800 text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            📋 Group Stage {allGroupsComplete() ? '✓' : ''}
          </button>
          <button
            onClick={goToThirdPlace}
            disabled={!allGroupsComplete()}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              currentStep === 'thirdplace'
                ? 'bg-gray-800 text-white shadow-sm'
                : !allGroupsComplete()
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            🥉 Best Third-Place {thirdPlaceComplete() ? '✓' : `(${selectedThirdPlaceTeams.length}/8)`}
          </button>
          <button
            onClick={goToKnockout}
            disabled={!thirdPlaceComplete()}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 ${
              currentStep === 'knockout'
                ? 'bg-gray-800 text-white shadow-sm'
                : !thirdPlaceComplete()
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            🏆 Knockout Stage
          </button>
        </div>

        {/* Step Content */}
        {currentStep === 'groups' && (
          <>
            <GroupStage
              groupsData={groupsData}
              groupRankings={groupRankings}
              onRankingChange={handleRankingChange}
            />
            {/* Bottom Navigation */}
            <div className="mt-8 flex justify-between items-center pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                {Object.keys(groupsData).filter(g => groupRankings[g] && groupRankings[g].length === 4).length}/12 groups completed
              </div>
              <button
                onClick={goToThirdPlace}
                disabled={!allGroupsComplete()}
                className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  !allGroupsComplete()
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-800 text-white hover:bg-gray-700 shadow-sm'
                }`}
              >
                Next: Third-Place Teams →
              </button>
            </div>
          </>
        )}

        {currentStep === 'thirdplace' && (
          <>
            <ThirdPlaceSelection
              thirdPlaceTeams={getThirdPlaceTeams()}
              selectedTeams={selectedThirdPlaceTeams}
              onSelectionChange={handleThirdPlaceSelection}
            />
            {/* Bottom Navigation */}
            <div className="mt-8 flex justify-between items-center pt-6 border-t border-gray-200">
              <button
                onClick={goToGroups}
                className="px-6 py-3 rounded-lg font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition"
              >
                ← Back to Groups
              </button>
              <button
                onClick={goToKnockout}
                disabled={!thirdPlaceComplete()}
                className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  !thirdPlaceComplete()
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-800 text-white hover:bg-gray-700 shadow-sm'
                }`}
              >
                Next: Knockout Stage →
              </button>
            </div>
          </>
        )}

        {currentStep === 'knockout' && (
          <>
            <KnockoutBracket
              advancedTeams={getAdvancedTeams()}
              knockoutWinners={knockoutWinners}
              onWinnerSelect={handleKnockoutWinner}
            />
            {/* Bottom Navigation */}
            <div className="mt-8 flex justify-between items-center pt-6 border-t border-gray-200">
              <button
                onClick={goToThirdPlace}
                className="px-6 py-3 rounded-lg font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition"
              >
                ← Back to Third-Place
              </button>
              <div className="text-sm text-gray-500">
                Champion selected: {knockoutWinners['FINAL'] ? '✓' : 'Not yet'}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;