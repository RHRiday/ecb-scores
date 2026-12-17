const KEY = "savedTeams";

export function getSavedTeams() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

// Saves (or updates, matched by team name) teams for use in later matches.
export function saveTeams(teams) {
  const saved = getSavedTeams();
  teams.forEach((team) => {
    const name = team.name.trim();
    if (!name) return;
    const entry = {
      name,
      players: team.players.filter((p) => p.trim() !== ""),
    };
    const index = saved.findIndex(
      (t) => t.name.toLowerCase() == name.toLowerCase()
    );
    if (index == -1) saved.push(entry);
    else saved[index] = entry;
  });
  localStorage.setItem(KEY, JSON.stringify(saved));
}

// Clears match/tournament state but keeps the saved teams.
export function clearAppState() {
  const saved = localStorage.getItem(KEY);
  localStorage.clear();
  if (saved) localStorage.setItem(KEY, saved);
}

export function writeSavedTeams(teams) {
  localStorage.setItem(KEY, JSON.stringify(teams));
}
