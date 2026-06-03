import React, { useState, useEffect, useCallback } from 'react';
import Flag from './Flag';

const KnockoutBracket = ({ advancedTeams, knockoutWinners, onWinnerSelect }) => {
  const [round32Matches, setRound32Matches] = useState([]);
  const [round16Matches, setRound16Matches] = useState([]);
  const [quarterMatches, setQuarterMatches] = useState([]);
  const [semiMatches, setSemiMatches] = useState([]);
  const [finalMatch, setFinalMatch] = useState(null);
  const [thirdPlaceMatch, setThirdPlaceMatch] = useState(null);
  const [champion, setChampion] = useState(null);

  // Helper: Get team by group and position
  const getTeamByPosition = (groupId, position) => {
    const team = advancedTeams.find(t => t.originalGroup === groupId && t.seed === position);
    return team || null;
  };

  // FIFA 2026 third-place slot definitions
  const thirdPlaceSlots = [
    { matchId: 'R32_73', allowedGroups: ['C', 'E', 'F', 'H', 'I'] },
    { matchId: 'R32_75', allowedGroups: ['E', 'F', 'G', 'I', 'J'] },
    { matchId: 'R32_78', allowedGroups: ['B', 'E', 'F', 'I', 'J'] },
    { matchId: 'R32_80', allowedGroups: ['A', 'E', 'H', 'I', 'J'] },
    { matchId: 'R32_81', allowedGroups: ['A', 'B', 'C', 'D', 'F'] },
    { matchId: 'R32_83', allowedGroups: ['C', 'D', 'F', 'G', 'H'] },
    { matchId: 'R32_86', allowedGroups: ['D', 'E', 'I', 'J', 'L'] },
    { matchId: 'R32_88', allowedGroups: ['E', 'H', 'I', 'J', 'K'] }
  ];

  // Allocate third-place teams to slots (each team used exactly once)
  const allocateThirdPlaceTeams = (thirdPlaceTeams) => {
    const availableTeams = [...thirdPlaceTeams];
    const allocation = new Map();
    const usedTeams = new Set();
    
    // First pass: assign teams that have restrictive options
    const sortedSlots = [...thirdPlaceSlots].sort((a, b) => 
      a.allowedGroups.length - b.allowedGroups.length
    );
    
    for (const slot of sortedSlots) {
      // Find a team from allowed groups that hasn't been used
      let foundTeam = null;
      for (const group of slot.allowedGroups) {
        const team = availableTeams.find(t => t.originalGroup === group && !usedTeams.has(t.name));
        if (team) {
          foundTeam = team;
          break;
        }
      }
      if (foundTeam) {
        allocation.set(slot.matchId, foundTeam);
        usedTeams.add(foundTeam.name);
      }
    }
    
    // Second pass: assign remaining teams to remaining slots
    const remainingTeams = availableTeams.filter(t => !usedTeams.has(t.name));
    let remainingIndex = 0;
    
    for (const slot of thirdPlaceSlots) {
      if (!allocation.has(slot.matchId) && remainingIndex < remainingTeams.length) {
        allocation.set(slot.matchId, remainingTeams[remainingIndex]);
        remainingIndex++;
      }
    }
    
    return allocation;
  };

  // Initialize bracket
  const initializeBracket = useCallback(() => {
    const groups = {};
    const thirdPlaceTeamsList = [];
    
    'ABCDEFGHIJKL'.split('').forEach(letter => {
      const winner = getTeamByPosition(letter, 'winner');
      const runner = getTeamByPosition(letter, 'runner');
      const third = getTeamByPosition(letter, 'third');
      
      groups[letter] = { winner, runner, third };
      
      if (third) {
        thirdPlaceTeamsList.push({ ...third, originalGroup: letter });
      }
    });
    
    const thirdPlaceAllocation = allocateThirdPlaceTeams(thirdPlaceTeamsList);
    
    const r32 = [
      { id: 'R32_73', team1: groups.A?.winner, team2: thirdPlaceAllocation.get('R32_73') || null, desc: 'Winner A vs 3rd place' },
      { id: 'R32_74', team1: groups.A?.runner, team2: groups.B?.runner, desc: 'Runner A vs Runner B' },
      { id: 'R32_75', team1: groups.B?.winner, team2: thirdPlaceAllocation.get('R32_75') || null, desc: 'Winner B vs 3rd place' },
      { id: 'R32_76', team1: groups.C?.winner, team2: groups.F?.runner, desc: 'Winner C vs Runner F' },
      { id: 'R32_77', team1: groups.F?.winner, team2: groups.C?.runner, desc: 'Winner F vs Runner C' },
      { id: 'R32_78', team1: groups.D?.winner, team2: thirdPlaceAllocation.get('R32_78') || null, desc: 'Winner D vs 3rd place' },
      { id: 'R32_79', team1: groups.D?.runner, team2: groups.G?.runner, desc: 'Runner D vs Runner G' },
      { id: 'R32_80', team1: groups.G?.winner, team2: thirdPlaceAllocation.get('R32_80') || null, desc: 'Winner G vs 3rd place' },
      { id: 'R32_81', team1: groups.E?.winner, team2: thirdPlaceAllocation.get('R32_81') || null, desc: 'Winner E vs 3rd place' },
      { id: 'R32_82', team1: groups.E?.runner, team2: groups.I?.runner, desc: 'Runner E vs Runner I' },
      { id: 'R32_83', team1: groups.I?.winner, team2: thirdPlaceAllocation.get('R32_83') || null, desc: 'Winner I vs 3rd place' },
      { id: 'R32_84', team1: groups.H?.winner, team2: groups.J?.runner, desc: 'Winner H vs Runner J' },
      { id: 'R32_85', team1: groups.J?.winner, team2: groups.H?.runner, desc: 'Winner J vs Runner H' },
      { id: 'R32_86', team1: groups.K?.winner, team2: thirdPlaceAllocation.get('R32_86') || null, desc: 'Winner K vs 3rd place' },
      { id: 'R32_87', team1: groups.K?.runner, team2: groups.L?.runner, desc: 'Runner K vs Runner L' },
      { id: 'R32_88', team1: groups.L?.winner, team2: thirdPlaceAllocation.get('R32_88') || null, desc: 'Winner L vs 3rd place' }
    ];
    
    const r32WithWinners = r32.map(match => ({
      ...match,
      winner: knockoutWinners[match.id] || null
    }));
    setRound32Matches(r32WithWinners);
    
    const r16 = [
      { id: 'R16_89', dependsOn: ['R32_73', 'R32_74'] },
      { id: 'R16_90', dependsOn: ['R32_75', 'R32_76'] },
      { id: 'R16_91', dependsOn: ['R32_77', 'R32_78'] },
      { id: 'R16_92', dependsOn: ['R32_79', 'R32_80'] },
      { id: 'R16_93', dependsOn: ['R32_81', 'R32_82'] },
      { id: 'R16_94', dependsOn: ['R32_83', 'R32_84'] },
      { id: 'R16_95', dependsOn: ['R32_85', 'R32_86'] },
      { id: 'R16_96', dependsOn: ['R32_87', 'R32_88'] }
    ];
    
    const r16WithWinners = r16.map(match => ({
      ...match,
      team1: null,
      team2: null,
      winner: knockoutWinners[match.id] || null
    }));
    setRound16Matches(r16WithWinners);
    
    const qf = [
      { id: 'QF_97', dependsOn: ['R16_89', 'R16_90'] },
      { id: 'QF_98', dependsOn: ['R16_91', 'R16_92'] },
      { id: 'QF_99', dependsOn: ['R16_93', 'R16_94'] },
      { id: 'QF_100', dependsOn: ['R16_95', 'R16_96'] }
    ];
    
    const qfWithWinners = qf.map(match => ({
      ...match,
      team1: null,
      team2: null,
      winner: knockoutWinners[match.id] || null
    }));
    setQuarterMatches(qfWithWinners);
    
    const sf = [
      { id: 'SF_101', dependsOn: ['QF_97', 'QF_98'] },
      { id: 'SF_102', dependsOn: ['QF_99', 'QF_100'] }
    ];
    
    const sfWithWinners = sf.map(match => ({
      ...match,
      team1: null,
      team2: null,
      winner: knockoutWinners[match.id] || null
    }));
    setSemiMatches(sfWithWinners);
    
    setFinalMatch({
      id: 'FINAL',
      dependsOn: ['SF_101', 'SF_102'],
      team1: null,
      team2: null,
      winner: knockoutWinners['FINAL'] || null
    });
    
    setThirdPlaceMatch({
      id: 'THIRD_PLACE',
      dependsOn: ['SF_101', 'SF_102'],
      team1: null,
      team2: null,
      winner: knockoutWinners['THIRD_PLACE'] || null
    });
  }, [advancedTeams, knockoutWinners]);
  
  // Update bracket from winners - CRITICAL: Update third-place immediately
  const updateBracketFromWinners = useCallback(() => {
    // Update Round of 16
    setRound16Matches(prev => prev.map(match => {
      const winner1 = knockoutWinners[match.dependsOn[0]];
      const winner2 = knockoutWinners[match.dependsOn[1]];
      return {
        ...match,
        team1: winner1 || null,
        team2: winner2 || null,
        winner: knockoutWinners[match.id] || match.winner
      };
    }));
    
    // Update Quarter-Finals
    setQuarterMatches(prev => prev.map(match => {
      const winner1 = knockoutWinners[match.dependsOn[0]];
      const winner2 = knockoutWinners[match.dependsOn[1]];
      return {
        ...match,
        team1: winner1 || null,
        team2: winner2 || null,
        winner: knockoutWinners[match.id] || match.winner
      };
    }));
    
    // Update Semi-Finals
    setSemiMatches(prev => prev.map(match => {
      const winner1 = knockoutWinners[match.dependsOn[0]];
      const winner2 = knockoutWinners[match.dependsOn[1]];
      return {
        ...match,
        team1: winner1 || null,
        team2: winner2 || null,
        winner: knockoutWinners[match.id] || match.winner
      };
    }));
    
    // Get current semi-final matches for third-place calculation
    const currentSemiMatches = semiMatches.map(match => ({
      ...match,
      winner: knockoutWinners[match.id] || match.winner
    }));
    
    // Update Third-Place Match - Calculate losers from semi-finals
    setThirdPlaceMatch(prev => {
      if (!prev) return null;
      
      const semi1 = currentSemiMatches.find(m => m.id === prev.dependsOn[0]);
      const semi2 = currentSemiMatches.find(m => m.id === prev.dependsOn[1]);
      
      let loser1 = null;
      let loser2 = null;
      
      // Calculate loser from semi-final 1
      if (semi1 && semi1.winner && semi1.team1 && semi1.team2) {
        // Loser is the team that is NOT the winner
        loser1 = semi1.team1.name === semi1.winner.name ? semi1.team2 : semi1.team1;
      } else if (semi1 && !semi1.winner && semi1.team1 && semi1.team2) {
        // No winner yet, teams are TBD
        loser1 = null;
      }
      
      // Calculate loser from semi-final 2
      if (semi2 && semi2.winner && semi2.team1 && semi2.team2) {
        loser2 = semi2.team1.name === semi2.winner.name ? semi2.team2 : semi2.team1;
      } else if (semi2 && !semi2.winner && semi2.team1 && semi2.team2) {
        loser2 = null;
      }
      
      return {
        ...prev,
        team1: loser1 || prev.team1,
        team2: loser2 || prev.team2,
        winner: knockoutWinners['THIRD_PLACE'] || prev.winner
      };
    });
    
    // Update Final
    setFinalMatch(prev => {
      if (!prev) return null;
      const winner1 = knockoutWinners[prev.dependsOn[0]];
      const winner2 = knockoutWinners[prev.dependsOn[1]];
      return {
        ...prev,
        team1: winner1 || null,
        team2: winner2 || null,
        winner: knockoutWinners['FINAL'] || prev.winner
      };
    });
    
    // Set champion if final winner is selected
    if (finalMatch && knockoutWinners['FINAL']) {
      setChampion(knockoutWinners['FINAL']);
    } else if (!knockoutWinners['FINAL']) {
      setChampion(null);
    }
  }, [knockoutWinners, finalMatch, semiMatches]);
  
  useEffect(() => {
    if (advancedTeams.length === 32) {
      initializeBracket();
    }
  }, [advancedTeams]);
  
  useEffect(() => {
    if (round32Matches.length > 0) {
      updateBracketFromWinners();
    }
  }, [knockoutWinners]);
  
  const selectWinner = useCallback((matchId, winner) => {
    if (knockoutWinners[matchId] === winner) return;
    
    // Clear dependent matches when resetting
    if (winner === null) {
      const clearDependents = (targetId) => {
        round16Matches.forEach(match => {
          if (match.dependsOn.includes(targetId) && knockoutWinners[match.id]) {
            onWinnerSelect(match.id, null);
            clearDependents(match.id);
          }
        });
        
        quarterMatches.forEach(match => {
          if (match.dependsOn.includes(targetId) && knockoutWinners[match.id]) {
            onWinnerSelect(match.id, null);
            clearDependents(match.id);
          }
        });
        
        semiMatches.forEach(match => {
          if (match.dependsOn.includes(targetId) && knockoutWinners[match.id]) {
            onWinnerSelect(match.id, null);
            clearDependents(match.id);
          }
        });
        
        if (finalMatch && finalMatch.dependsOn.includes(targetId) && knockoutWinners['FINAL']) {
          onWinnerSelect('FINAL', null);
        }
        
        if (thirdPlaceMatch && thirdPlaceMatch.dependsOn.includes(targetId) && knockoutWinners['THIRD_PLACE']) {
          onWinnerSelect('THIRD_PLACE', null);
        }
      };
      
      clearDependents(matchId);
    }
    
    onWinnerSelect(matchId, winner);
  }, [knockoutWinners, onWinnerSelect, round16Matches, quarterMatches, semiMatches, finalMatch, thirdPlaceMatch]);
  
  const isMatchReady = (match) => {
    return match && match.team1 && match.team2 && match.team1 !== null && match.team2 !== null;
  };
  
  // MatchCard component - Winner gets black background, hover shows black background
  const MatchCard = ({ match, onSelectWinner, showDesc = false }) => {
    if (!match) return null;
    
    const matchReady = isMatchReady(match);
    const hasWinner = match.winner !== null;
    const winnerTeam = hasWinner ? match.winner : null;
    
    // Check if team is selected as winner
    const isTeam1Winner = winnerTeam && match.team1 && winnerTeam.name === match.team1.name;
    const isTeam2Winner = winnerTeam && match.team2 && winnerTeam.name === match.team2.name;
    
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden transition-shadow hover:shadow-md">
        <div className="bg-gray-50 px-3 py-1.5 border-b border-gray-100">
          <div className="text-xs font-mono text-gray-500 text-center">
            {match.id.replace('_', ' ')}
            {showDesc && match.desc && (
              <span className="block text-[10px] text-gray-400 mt-0.5">{match.desc}</span>
            )}
          </div>
        </div>
        
        <div className="p-3">
          {/* Team 1 */}
          <div 
            onClick={() => matchReady && !hasWinner && onSelectWinner(match.id, match.team1)}
            className={`p-2 rounded-lg cursor-pointer transition-all duration-200 ${
              isTeam1Winner
                ? 'bg-gray-900 text-white shadow-md'
                : matchReady && !hasWinner
                ? ' hover:text-white border border-transparent hover:border-gray-700'
                : matchReady && hasWinner && !isTeam1Winner
                ? 'opacity-40 cursor-not-allowed bg-gray-100'
                : 'opacity-40 cursor-not-allowed bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              {match.team1?.flag && (
                <Flag flagUrl={match.team1.flag} teamName={match.team1.name} size="lg" />
              )}
              <span className={`text-base font-medium truncate ${isTeam1Winner ? 'text-white' : 'text-gray-800'}`}>
                {match.team1?.name || 'TBD'}
              </span>
              {isTeam1Winner && (
                <i className="fas fa-check-circle text-white text-sm ml-auto"></i>
              )}
            </div>
          </div>
          
          {/* VS */}
          <div className="flex justify-center my-1">
            <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">VS</span>
          </div>
          
          {/* Team 2 */}
          <div 
            onClick={() => matchReady && !hasWinner && onSelectWinner(match.id, match.team2)}
            className={`p-2 rounded-lg cursor-pointer transition-all duration-200 ${
              isTeam2Winner
                ? 'bg-gray-900 text-white shadow-md'
                : matchReady && !hasWinner
                ? ' hover:text-white border border-transparent hover:border-gray-700'
                : matchReady && hasWinner && !isTeam2Winner
                ? 'opacity-40 cursor-not-allowed bg-gray-100'
                : 'opacity-40 cursor-not-allowed bg-gray-50'
            }`}
          >
            <div className="flex items-center gap-3">
              {match.team2?.flag && (
                <Flag flagUrl={match.team2.flag} teamName={match.team2.name} size="lg" />
              )}
              <span className={`text-base font-medium truncate ${isTeam2Winner ? 'text-white' : 'text-gray-800'}`}>
                {match.team2?.name || 'TBD'}
              </span>
              {isTeam2Winner && (
                <i className="fas fa-check-circle text-white text-sm ml-auto"></i>
              )}
            </div>
          </div>
        </div>
        
        {hasWinner && (
          <div className="border-t border-gray-100 py-1.5 text-center bg-gray-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectWinner(match.id, null);
              }}
              className="text-xs text-gray-500 hover:text-red-500 transition px-2 font-medium"
            >
              Reset Match
            </button>
          </div>
        )}
      </div>
    );
  };
  
  const groupMatchesInRows = (matches, teamsPerRow = 4) => {
    const rows = [];
    for (let i = 0; i < matches.length; i += teamsPerRow) {
      rows.push(matches.slice(i, i + teamsPerRow));
    }
    return rows;
  };
  
  if (advancedTeams.length !== 32) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-4xl mb-3">⚠️</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          Not enough teams advanced
        </h3>
        <p className="text-gray-500 text-sm">
          Current advanced teams: {advancedTeams.length}/32
        </p>
        <p className="text-gray-400 text-xs mt-2">
          Please complete all group rankings and select exactly 8 third-place teams
        </p>
      </div>
    );
  }
  
  const r32Rows = groupMatchesInRows(round32Matches, 4);
  const r16Rows = groupMatchesInRows(round16Matches, 4);
  
  return (
    <div>
      {champion && (
        <div className="bg-gray-900 rounded-xl p-4 mb-6 text-center shadow-md">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="text-2xl">🏆</span>
            <h2 className="text-xl font-bold text-white">CHAMPION: {champion.name}</h2>
            <Flag flagUrl={champion.flag} teamName={champion.name} size="lg" />
          </div>
          <button
            onClick={() => onWinnerSelect('FINAL', null)}
            className="mt-2 text-xs text-gray-400 hover:text-white transition"
          >
            Reset Champion
          </button>
        </div>
      )}
      
      <div className="space-y-5">
        {/* Round of 32 */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-4 py-2.5 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800 text-base">Round of 32</h3>
            <p className="text-xs text-gray-500">16 matches · Click team to advance</p>
          </div>
          <div className="p-4">
            {r32Rows.map((row, rowIdx) => (
              <div key={`r32-row-${rowIdx}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                {row.map(match => (
                  <MatchCard key={match.id} match={match} onSelectWinner={selectWinner} showDesc={true} />
                ))}
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-center">
          <div className="text-gray-300 text-lg">▼</div>
        </div>
        
        {/* Round of 16 */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-4 py-2.5 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800 text-base">Round of 16</h3>
            <p className="text-xs text-gray-500">8 matches</p>
          </div>
          <div className="p-4">
            {r16Rows.map((row, rowIdx) => (
              <div key={`r16-row-${rowIdx}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                {row.map(match => (
                  <MatchCard key={match.id} match={match} onSelectWinner={selectWinner} />
                ))}
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-center">
          <div className="text-gray-300 text-lg">▼</div>
        </div>
        
        {/* Quarter Finals */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-4 py-2.5 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800 text-base">Quarter Finals</h3>
            <p className="text-xs text-gray-500">4 matches</p>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {quarterMatches.map(match => (
                <MatchCard key={match.id} match={match} onSelectWinner={selectWinner} />
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex justify-center">
          <div className="text-gray-300 text-lg">▼</div>
        </div>
        
        {/* Semi Finals + Final + Third Place */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="bg-gray-100 px-4 py-2.5 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800 text-base">Semi Finals</h3>
              <p className="text-xs text-gray-500">2 matches</p>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {semiMatches.map(match => (
                  <MatchCard key={match.id} match={match} onSelectWinner={selectWinner} />
                ))}
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border-2 border-gray-600 overflow-hidden shadow-md">
            <div className="bg-gray-900 px-4 py-2.5">
              <h3 className="font-bold text-white text-base text-center">🏆 FINAL 🏆</h3>
            </div>
            <div className="p-4">
              {finalMatch && (
                <MatchCard match={finalMatch} onSelectWinner={selectWinner} />
              )}
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-300 overflow-hidden">
            <div className="bg-gray-700 px-4 py-2.5">
              <h3 className="font-semibold text-white text-base text-center">🥉 Third Place Play-Off</h3>
            </div>
            <div className="p-4">
              {thirdPlaceMatch && (
                <MatchCard match={thirdPlaceMatch} onSelectWinner={selectWinner} />
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
        <p className="text-xs text-gray-500">
          💡 Click on a team to advance them as the match winner. Winners automatically populate the next round.
          <br />
          🔄 Click "Reset Match" to change a pick — this will also clear any dependent matches in later rounds.
          <br />
          📋 Matchups follow official FIFA 2026 World Cup bracket structure.
          <br />
          🥉 Third-place match teams appear IMMEDIATELY after semi-final winners are selected (no need to wait for final).
          <br />
          ⚫ Selected winners turn black with a checkmark icon.
        </p>
      </div>
    </div>
  );
};

export default KnockoutBracket;