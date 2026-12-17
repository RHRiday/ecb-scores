<template>
  <div class="container mt-3">
    <ongoing-confirmation-card :hasOngoingMatch="hasOngoingMatch" :hasOngoingTournament="hasOngoingTournament"
      @start-new="startNew" v-if="step == 0"></ongoing-confirmation-card>
    <!-- <button type="button" class="btn btn-outline-success" @click="fillup">
      Fill up
    </button> -->
    <div class="mb-2" aria-details="Team names" v-if="step >= 1">
      <h3>Enter team names:</h3>
      <div class="row gy-2">
        <div v-for="(team, teamIndex) in allTeams" class="col-md-6" :key="teamIndex">
          <div class="d-flex gap-2 align-items-stretch">
            <div class="form-floating flex-grow-1">
              <input type="text" class="form-control" :id="'team-' + teamIndex + 1" placeholder="Rakib's team"
                v-model="allTeams[teamIndex].name" :disabled="isSetTeamNames" />
              <label :for="'team-' + teamIndex + 1">Team #{{ teamIndex + 1 }}</label>
            </div>
            <button type="button" class="btn btn-outline-danger" v-if="!isSetTeamNames && allTeams.length > 2"
              @click="removeTeam(teamIndex)" title="Remove team">
              &times;
            </button>
          </div>
          <select class="form-select form-select-sm mt-1" v-if="savedTeams.length && !isSetTeamNames"
            @change="useSavedTeam(teamIndex, $event)">
            <option value="">Use a saved team...</option>
            <option v-for="saved in savedTeams" :value="saved.name">
              {{ saved.name }} ({{ saved.players.length }} players)
            </option>
          </select>
        </div>
        <div class="col-12 d-flex flex-wrap gap-2">
          <button type="button" class="btn btn-outline-info" @click="addIntoTeams" v-if="!isSetTeamNames">
            <fa-icon icon="plus" /> Add team
          </button>
          <button type="button" class="btn btn-success flex-fill" @click="setTeamNames" v-if="!isSetTeamNames">
            Set teams
          </button>
          <button type="button" class="btn btn-secondary" @click="editTeamNames" v-else>
            <fa-icon icon="pen-to-square" /> Edit teams
          </button>
        </div>
      </div>
    </div>
    <div class="mb-2" aria-details="Team size" v-if="step >= 2">
      <h3>Players per team:</h3>
      <div class="row">
        <div class="col-md-6 gy-2">
          <input type="text" class="form-control" placeholder="For example: 11" v-model="teamSize"
            :disabled="isSetTeamSize" />
        </div>
        <div class="col-md-3 col-lg-2 d-grid gy-2">
          <button type="button" class="btn btn-success" @click="setTeamSize" v-if="!isSetTeamSize">
            Add team
          </button>
          <button type="button" class="btn btn-secondary" @click="editTeamSize" v-else>
            <fa-icon icon="pen-to-square" />
          </button>
        </div>
      </div>
    </div>
    <div class="mb-2" aria-details="Team details" v-if="step >= 3">
      <h3>Enter player names <small class="text-muted fs-6">(optional, you can add them during the match)</small>:</h3>
      <div class="row gy-2">
        <div v-for="team in allTeams" class="col-md-6">
          <Accordion>
            <template #header>
              Team: &nbsp; <span class="fw-bold">{{ team.name }}</span>
            </template>
            <template #content>
              <input v-for="(player, index) in team.players" :key="index" type="text" class="form-control mb-1"
                :placeholder="'Player name #' + (parseInt(index) + 1)" v-model="team.players[index]"
                :disabled="hasTournamentBegun" @input="saveState" />
            </template>
          </Accordion>
        </div>
        <div class="col-md-3 col-lg-2 d-grid my-2">
          <button type="button" class="btn btn-outline-success" @click="startTournament" v-if="!hasTournamentBegun">
            Begin tournament
          </button>
          <button type="button" class="btn btn-secondary" @click="redoTournament" v-else>
            Re-entry
          </button>
        </div>
      </div>
    </div>
    <div class="mb-2" aria-details="Match setup" v-if="hasTournamentBegun && step >= 4">
      <h3>Select 2 playing teams:</h3>
      <div class="row gy-3">
        <div class="col-md-6" v-for="(playingTeam, index) in playingTeams">
          <label :for="'playing-team-' + index + 1">
            Team #0{{ index + 1 }}:
          </label>
          <select class="form-select mt-2" :id="'playing-team-' + index + 1" v-model="playingTeams[index]">
            <option v-for="team in allTeams" :value="team">
              {{ team.name }}
            </option>
          </select>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold" for="max-overs">Overs per innings</label>
          <input type="number" min="1" step="1" id="max-overs" class="form-control" placeholder="For example: 10"
            v-model.number="maxOvers" @input="saveState" />
        </div>
        <div class="col-md-3 col-lg-2 d-grid my-2">
          <button type="button" class="btn btn-outline-success" @click="setPlayingTeams">
            Start match
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import _ from "lodash";
import { clearAppState, getSavedTeams } from "../plugins/savedTeams.js";
import Accordion from "../components/Accordion.vue";
import OngoingConfirmationCard from "../components/OngoingConfirmationCard.vue";
export default {
  components: { Accordion, OngoingConfirmationCard },
  beforeMount() {
    this.hasOngoingMatch =
      JSON.parse(localStorage.getItem("hasOngoingMatch")) ?? false;
    this.hasOngoingTournament =
      JSON.parse(localStorage.getItem("hasOngoingTournament")) ?? false;
    if (!this.hasOngoingMatch && !this.hasOngoingTournament) {
      this.step++;
    }
  },
  mounted() {
    this.loadState();
  },
  data() {
    return {
      step: 0,
      isSetTeamNames: false,
      isSetTeamSize: false,
      hasTournamentBegun: false,
      teamSize: null,
      maxOvers: null,
      allTeams: [
        {
          name: "",
          players: [],
        },
        {
          name: "",
          players: [],
        },
      ],
      playingTeams: [],
      hasOngoingMatch: false,
      hasOngoingTournament: false,
      savedTeams: getSavedTeams(),
    };
  },
  methods: {
    addIntoTeams() {
      this.allTeams.push({
        name: "",
        players: [],
      });
    },
    removeTeam(index) {
      this.allTeams.splice(index, 1);
    },
    useSavedTeam(index, event) {
      const saved = this.savedTeams.find((t) => t.name == event.target.value);
      event.target.value = "";
      if (!saved) return;
      this.allTeams[index] = { name: saved.name, players: [...saved.players] };
      if (!this.teamSize) {
        this.teamSize = Math.max(
          ...this.allTeams.map((t) => t.players.length),
          2
        );
      }
    },
    setTeamNames() {
      if (this.checkAllTeamNamesAreSet() && this.checkTeamNamesAreUnique()) {
        this.isSetTeamNames = true;
        if (this.isSetTeamSize) {
          this.resizeTeam();
        }
        this.step++;
        this.saveState();
      }
    },
    setTeamSize() {
      if (!Number.isInteger(Number(this.teamSize)) || Number(this.teamSize) < 2) {
        this.toastr$.error("Please set how many players (at least 2) will play per team.");
      } else {
        this.isSetTeamSize = true;
        this.step++;
        this.resizeTeam();
        this.saveState();
      }
    },
    resizeTeam() {
      this.addPlayerIntoEachTeam();
      this.removePlayerFromEachTeam();
    },
    addPlayerIntoEachTeam() {
      this.allTeams.map((team) => {
        for (
          let playerCount = team.players.length;
          playerCount < this.teamSize;
          playerCount++
        ) {
          team.players.push("");
        }
      });
    },
    removePlayerFromEachTeam() {
      this.allTeams.map((team) => {
        for (
          let playerCount = team.players.length;
          playerCount > this.teamSize;
          playerCount--
        ) {
          team.players.pop();
        }
      });
    },
    startTournament() {
      if (this.checkTeamMembersAreUnique()) {
        this.step++;
        this.hasTournamentBegun = true;
        this.playingTeams = [
          {
            name: "",
            players: [],
          },
          {
            name: "",
            players: [],
          },
        ];
        this.saveState();
      }
    },
    editTeamNames() {
      this.isSetTeamNames = !this.isSetTeamNames;
      this.hasTournamentBegun = false;
      this.step--;
    },
    editTeamSize() {
      this.isSetTeamSize = !this.isSetTeamSize;
      this.hasTournamentBegun = false;
      this.step--;
    },
    redoTournament() {
      this.hasTournamentBegun = !this.hasTournamentBegun;
      this.step--;
    },
    setPlayingTeams() {
      const playing2Teams = this.playingTeams.filter((team) => {
        return team.name.trim() !== "";
      });
      const playingTeamNames = this.playingTeams.map((team) => team.name);

      const isDuplicate =
        new Set(playingTeamNames).size !== playing2Teams.length;
      if (!Number.isInteger(this.maxOvers) || this.maxOvers < 1) {
        this.toastr$.error("Set the number of overs per innings.");
      } else if (playing2Teams.length !== 2) {
        this.toastr$.error("You must select 2 teams to start game.");
      } else if (isDuplicate) {
        this.toastr$.error("Two teams are same!");
      } else {
        this.saveState();
        this.$router.push({
          name: "ScoreBoard",
        });
      }
    },
    checkAllTeamNamesAreSet() {
      const namedTeams = this.allTeams.filter((team) => team.name.trim() !== "");
      if (namedTeams.length < 2) {
        this.toastr$.error("A game must have at least 2 teams.");
        return false;
      }
      this.allTeams = namedTeams;
      return true;
    },
    checkTeamNamesAreUnique() {
      const lowerCaseTeamNames = this.allTeams.map((team) =>
        team.name.toLowerCase()
      );

      const hasDuplicate =
        new Set(lowerCaseTeamNames).size !== this.allTeams.length;
      if (hasDuplicate) {
        this.toastr$.error("Set unique team names!");
        return false;
      }
      return true;
    },
    checkTeamMembersAreUnique() {
      let allPlayers = [];
      this.allTeams.forEach((team) =>
        team.players.forEach((player) => allPlayers.push(player.toLowerCase()))
      );
      let trimmedAllPlayers = allPlayers
        .map((player) => player.trim())
        .filter((player) => player !== "");
      const hasDuplicate =
        new Set(trimmedAllPlayers).size !== trimmedAllPlayers.length;
      if (hasDuplicate) {
        this.toastr$.error("Set unique player names!");
        return false;
      }
      return true;
    },
    saveState() {
      sessionStorage.setItem("hasOngoingTournament", JSON.stringify(true));
      sessionStorage.setItem("tournamentTeams", JSON.stringify(this.allTeams));
      sessionStorage.setItem("teamSize", JSON.stringify(this.teamSize));
      sessionStorage.setItem("maxOvers", JSON.stringify(this.maxOvers));
      sessionStorage.setItem("playingTeams", JSON.stringify(this.playingTeams));
      sessionStorage.removeItem("hasOngoingMatch");
    },
    loadState() {
      const hasOngoingTournament = JSON.parse(sessionStorage.getItem('hasOngoingTournament')) ?? false;

      if (hasOngoingTournament) {
        const savedAllTeams = JSON.parse(
          sessionStorage.getItem("tournamentTeams")
        );
        if (savedAllTeams) {
          this.allTeams = savedAllTeams;
          this.isSetTeamNames = true;
          this.step = 2;
        }
        const savedTeamSize = JSON.parse(sessionStorage.getItem("teamSize"));
        if (savedTeamSize) {
          this.teamSize = savedTeamSize;
          this.isSetTeamSize = true;
          this.step = 3;
        }
        this.maxOvers = JSON.parse(sessionStorage.getItem("maxOvers"));
        const savedPlayingTeams = JSON.parse(
          sessionStorage.getItem("playingTeams")
        );
        if (savedPlayingTeams && savedPlayingTeams.length) {
          this.hasTournamentBegun = true;
          this.step = 4;
          this.playingTeams = savedPlayingTeams;
        }
      }
    },
    startNew() {
      clearAppState();
      this.step = 1;
    },
  },
};
</script>
