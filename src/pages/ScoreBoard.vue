<template>
  <div class="container mt-3">
    <div class="score-hero">
      <!-- Toss: choose the batting team -->
      <template v-if="!battingTeam">
        <div class="meta text-uppercase">Toss</div>
        <div class="h5 mb-3">Who is batting first?</div>
        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn toss-choice" v-for="(team, index) in playingTeams" :key="index"
            :class="{ active: selectedBattingNow == team.name }" @click="selectedBattingNow = team.name">
            {{ team.name }}
          </button>
        </div>
        <button type="button" class="btn hero-btn primary w-100 mt-3" @click="setBattingTeam"
          :disabled="selectedBattingNow == ''">
          <fa-icon icon="check" /> Start innings
        </button>
      </template>

      <!-- Live score -->
      <template v-else>
        <div class="d-flex justify-content-between align-items-center">
          <div class="meta text-uppercase">
            {{ isTargetSet ? "2nd innings" : "1st innings" }} &middot;
            <span class="fw-bold badge bg-success">{{ battingTeam.name }}</span>
          </div>
          <button type="button" class="btn hero-btn btn-sm" @click="battingTeam = ''" v-if="!matchOngoing"
            title="Change batting team">
            <fa-icon icon="pen-to-square" />
          </button>
        </div>
        <div class="my-1">
          <span class="runs">{{ totalRun(battingTeam.name) }}</span><span class="wkts">/{{ wicketsFallen }}</span>
        </div>
        <div class="meta">
          Overs {{ totalOvers(battingTeam.name) }}<span v-if="maxOvers"> / {{ maxOvers }}</span>
          &middot; Run rate {{ runRate(battingTeam.name).toFixed(2) }}
        </div>
        <div class="chase" v-if="isTargetSet && !isMatchWon">
          Target {{ target }} &middot; need {{ Math.max(target - totalRun(battingTeam.name), 0) }}<span v-if="maxOvers">
            from {{ ballsLeft }} balls</span>
        </div>
        <div class="chase" v-if="isMatchWon">{{ resultText() }}</div>
        <div class="d-flex flex-wrap gap-1 mt-3" v-if="scoreUpdates.length">
          <span v-for="(ball, i) in reversedScoreUpdates.slice(0, 8)" :key="i" class="ball"
            :class="{ four: ball.includes('4') || ball.includes('6'), out: ball.split(' ').some((b) => b == 'w' || b == 'ro') }">{{
              ball }}</span>
        </div>

        <!-- Innings / match actions -->
        <div class="hero-actions">
          <ConfirmationModal header="Confirm switch innings?" confirmLabel="Switch" triggerLabel="Switch innings"
            triggerIcon="forward-step" triggerClass="btn hero-btn primary" @confirm="switchInnings"
            v-if="!isTargetSet && matchOngoing" />
          <ConfirmationModal header="End the match?"
            message="End the match now and calculate the result? You can resume it afterwards if this was a mistake."
            triggerLabel="End match" triggerIcon="toggle-on" triggerClass="btn hero-btn danger"
            confirmLabel="End match" confirmClass="btn-danger" @confirm="endMatch"
            v-if="isTargetSet && !isMatchWon" />
          <template v-if="isMatchWon">
            <button type="button" class="btn hero-btn primary" @click="showMatchResultModal">
              <fa-icon icon="forward-step" /> Match result
            </button>
            <button type="button" class="btn hero-btn" @click="resumeMatch" v-if="endedManually">
              <fa-icon icon="rotate-left" /> Resume match
            </button>
          </template>
        </div>
      </template>
      <MatchResultModal @next-match="refreshForNewMatch" @export-json="exportToJson" @hide-result="() => showMatchResult = false"
        :header="resultText()" v-if="showMatchResult" />
    </div>
    <div aria-details="Match functions" v-if="battingTeam">
      <h3>Match Functions:</h3>
      <div class="functions-grid" v-if="!scoringClosed">
        <div class="fn-left">
              <ScoreModal :header="'Set score'" :secondButtonClass="'warning'" :modalCondition="canSetScore"
                :tooltipIcons="['pen', 'clipboard-list']" tile label="Set score">
                <template #selectOption>
                  <div class="col-auto d-grid" v-for="(item, index) in availableScores" :key="index">
                    <button type="button" class="btn btn-dark" @click="addScore(item)" :disabled="checkSelectableScores(item)">
                      {{ item.show }}
                    </button>
                  </div>
                </template>
                <template #setOptions>
                  <div class="w-100 selected-scores">
                    <span class="small text-muted me-1">Selected:</span>
                    <span v-for="(item, i) in selectedScores" :key="i" class="badge bg-dark me-1">{{ item.show }}</span>
                    <span v-if="!selectedScores.length" class="small text-muted">none</span>
                  </div>
                  <button type="button" class="btn btn-danger" @click="undoScore">
                    <fa-icon icon="rotate-left" /> Undo
                  </button>
                  <button type="button" class="btn btn-primary" @click="setScore" :disabled="batsmanInPitch.length != 2">
                    <fa-icon icon="plus" /> Add
                  </button>
                </template>
              </ScoreModal>
          <button type="button" class="btn btn-danger fn-undo" @pointerdown="pressStart" @pointerup="pressEnd"
            @pointerleave="pressEnd" @pointercancel="pressEnd" @contextmenu.prevent @click="undoClick">
            <fa-icon icon="rotate-left" /> &nbsp; <fa-icon icon="clipboard-list" />
          </button>
        </div>
        <div class="fn-right">
              <ScoreModal :header="'Choose batters'" :secondButtonClass="'primary'" :modalCondition="battingTeam"
                :tooltipIcons="['walking', 'plus']" tile label="Add batters">
                <template #selectOption>
                  <div class="col-12">
                    <input type="text" class="form-control" v-model="newBatterName"
                      placeholder="New batter name (or pick below)" @keyup.enter="setBatters" />
                  </div>
                  <div class="col-auto d-grid" v-for="(player, index) in battingPlayers" :key="index">
                    <button type="button" class="btn" :class="[
                      batters.some((batter) => batter.name == player) ||
                        selectedBatter == player
                        ? 'btn-info'
                        : 'btn-outline-secondary',
                    ]" :disabled="batters.some((batter) => batter.name == player)" @click="selectBatter(player)">
                      {{ player }}
                    </button>
                  </div>
                </template>
                <template #setOptions>
                  <button type="button" class="btn btn-primary" @click="setBatters">
                    <fa-icon icon="circle-plus" /> Add
                  </button>
                </template>
              </ScoreModal>
              <ScoreModal :header="'Choose bowler'" :secondButtonClass="'primary'" :modalCondition="bowlingTeam"
                :tooltipIcons="['person-running', 'baseball-ball']" tile label="Select bowler">
                <template #selectOption>
                  <div class="col-12">
                    <input type="text" class="form-control" v-model="newBowlerName"
                      placeholder="New bowler name (or pick below)" @keyup.enter="setBowlers" />
                  </div>
                  <div class="col-auto d-grid" v-for="(player, index) in bowlingPlayers" :key="index">
                    <button type="button" class="btn" :class="[
                      selectedBowler == player ? 'btn-info' : 'btn-outline-secondary',
                    ]" @click="selectBowler(player)">
                      {{ player }}
                    </button>
                  </div>
                </template>
                <template #setOptions><button type="button" class="btn btn-primary" @click="setBowlers">
                    <fa-icon icon="check" /> Select
                  </button></template>
              </ScoreModal>
          <div class="fn-wrap">
            <button type="button" class="btn fn-btn btn-secondary" @click="switchBatter"
              :disabled="batsmanInPitch.length < 2">
              <span class="fn-label">Switch batsman</span>
              <span class="fn-icons"><fa-icon icon="toggle-on" /> &nbsp; <fa-icon icon="walking" /></span>
            </button>
          </div>
        </div>
      </div>
      <div class="d-flex gap-2" v-else>
        <button type="button" class="btn btn-danger fn-undo flex-fill" @pointerdown="pressStart" @pointerup="pressEnd"
            @pointerleave="pressEnd" @pointercancel="pressEnd" @contextmenu.prevent @click="undoClick">
            <fa-icon icon="rotate-left" /> &nbsp; <fa-icon icon="clipboard-list" />
          </button>
        <button type="button" class="btn btn-warning flex-fill" @click="exportBanner" v-if="isMatchWon">
          <fa-icon icon="image" /> Scorecard image
        </button>
      </div>
      <button type="button" class="btn btn-warning w-100 mt-2" @click="exportBanner" v-if="isMatchWon && !scoringClosed">
        <fa-icon icon="image" /> Scorecard image
      </button>
    </div>
    <div class="mb-2" aria-details="Scorecard" v-if="matchOngoing && showScorecard">
      <h3 class="my-2">Scorecard:</h3>
      <ul class="nav nav-tabs" role="tablist">
        <li class="nav-item team-tab" v-for="(team, teamN) in orderedTeams" :key="team.name">
          <button type="button" role="tab" class="nav-link w-100" data-bs-toggle="tab"
            :class="{ active: teamN == 0 }" :style="{ fontSize: tabFontSize(team.name) }"
            :data-bs-target="'#' + $_.kebabCase(team.name) + '_scorecard'">
            {{ team.name }}
          </button>
        </li>
      </ul>
      <div class="tab-content">
        <div v-for="(team, teamN) in orderedTeams" :key="team.name" class="tab-pane fade py-3"
          :class="{ 'show active': teamN == 0 }"
          :id="$_.kebabCase(team.name) + '_scorecard'">
          <div class="row fw-bold">
            <div class="col-1">#</div>
            <div class="col-4">Batsman</div>
            <div class="col-2">Run</div>
            <div class="col-2">Balls</div>
            <div class="col-3">S/R</div>
          </div>
          <div class="row my-1 rounded" v-for="(batter, index) in batters.filter(
            (b) => b.team == team.name
          )" :class="{
            'bg-info bg-gradient': batsmanInPitch.some(
              (batsman) => batsman.name == batter.name
            ),
          }" :key="index">
            <div class="col-1">
              {{ index + 1 }}
            </div>
            <div class="col-4">
              {{ batter.name + markOnCurrentBatsman(batter.name) }}
            </div>
            <div class="col-2">
              {{ batter.run }}
            </div>
            <div class="col-2">
              {{ batter.balls }}
            </div>
            <div class="col-3">
              {{ batter.balls ? ((batter.run / batter.balls) * 100).toFixed(2) : "0.00" }}
            </div>
          </div>
          <div class="row my-3 fw-bold border border-dark border-end-0 border-start-0">
            <div class="col-4">
              Extras:
              {{ extraRun(team.name) }}
            </div>
            <div class="col-2">Runs</div>
            <div class="col-3">Overs</div>
            <div class="col-3">R/Rate</div>
            <div class="col-4">Total</div>
            <div class="col-2">
              {{ totalRun(team.name) }}
            </div>
            <div class="col-3">
              {{ totalOvers(team.name) }}
            </div>
            <div class="col-3">
              {{ runRate(team.name).toFixed(2) }}
            </div>
          </div>
          <div class="row fw-bold">
            <div class="col-1">#</div>
            <div class="col-4">Bowler</div>
            <div class="col-2">Overs</div>
            <div class="col-2 d-none d-md-block">Runs/Wickets</div>
            <div class="col-2 d-md-none">R/Wkt</div>
            <div class="col-3">Econ</div>
          </div>
          <div class="row" v-for="(bowler, index) in bowlers.filter(
            (b) => b.team != team.name
          )" :class="{
            'bg-warning bg-gradient': bowler.name == selectedBowler,
          }" :key="index">
            <div class="col-1">
              {{ index + 1 }}
            </div>
            <div class="col-4">
              {{ bowler.name }}
            </div>
            <div class="col-2">
              {{ Math.floor(bowler.balls / 6) + "." + (bowler.balls % 6) }}
            </div>
            <div class="col-2">{{ bowler.run }}/{{ bowler.wickets }}</div>
            <div class="col-3">
              {{ bowler.balls ? ((bowler.run / bowler.balls) * 6).toFixed(2) : "0.00" }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import availableHits from "../plugins/availableHits.js";
import { Tooltip } from "bootstrap";
import { saveAs } from "file-saver";
import ScoreModal from "../components/ScoreModal.vue";
import ButtonTooltip from "../components/ButtonTooltip.vue";
import ConfirmationModal from "../components/ConfirmationModal.vue";
import MatchResultModal from "../components/MatchResultModal.vue";
import _ from "lodash";
import { exportScorecardImage } from "../plugins/scorecardImage.js";
export default {
  components: { ScoreModal, ButtonTooltip, ConfirmationModal, MatchResultModal },
  mounted() {
    new Tooltip(document.body, {
      selector: "[data-bs-toggle='tooltip']",
    });
  },
  data() {
    return {
      $_: _,
      tournamentTeams: [],
      playingTeams: [],
      selectedBattingNow: "",
      battingTeam: "",
      batters: [],
      bowlers: [],
      players: [],
      selectedBatter: "",
      selectedBowler: "",
      maxOvers: null,
      endedManually: false,
      longPressed: false,
      pressTimer: null,
      newBatterName: "",
      newBowlerName: "",
      availableScores: availableHits,
      selectedScores: [],
      scores: [],
      scoreUpdates: [],
      matchOngoing: false,
      tournamentOngoing: false,
      showScorecard: false,
      isTargetSet: false,
      isMatchWon: false,
      showMatchResult: false,
    };
  },
  computed: {
    bowlingTeam() {
      if (this.battingTeam) {
        return this.playingTeams.find(
          (team) => team.name != this.battingTeam.name
        );
      } else {
        return "";
      }
    },
    battingPlayers() {
      return (this.battingTeam?.players ?? []).filter((p) => p.trim() !== "");
    },
    bowlingPlayers() {
      return (this.bowlingTeam?.players ?? []).filter((p) => p.trim() !== "");
    },
    batsmanInPitch() {
      return this.batters.filter((batter) => {
        return !batter.isOut && batter.team == this.battingTeam.name;
      });
    },
    bowlersUsed() {
      return this.bowlers.filter((bowler) => {
        return bowler.team == this.bowlingTeam.name;
      });
    },
    canSetScore() {
      return this.batsmanInPitch.length >= 2 && this.bowlersUsed.length > 0;
    },
    reversedScoreUpdates() {
      return this.scoreUpdates.slice().reverse();
    },
    inningsOverLimit() {
      // The batting team has faced all of the allowed overs.
      return (
        this.maxOvers > 0 &&
        this.battingTeam != "" &&
        this.totalBalls(this.battingTeam.name) >= this.maxOvers * 6
      );
    },
    isAllOut() {
      if (!this.battingTeam) return false;
      const outBatsmen = this.batters.filter(
        (b) => b.team == this.battingTeam.name && b.isOut
      ).length;
      return outBatsmen + 1 >= this.battingTeam.players.length;
    },
    firstInningsDone() {
      return (
        this.battingTeam != "" &&
        !this.isTargetSet &&
        (this.inningsOverLimit || this.isAllOut)
      );
    },
    scoringClosed() {
      return this.isMatchWon || this.firstInningsDone;
    },
    // The team that batted first is always shown on the left.
    orderedTeams() {
      if (!this.battingTeam) return this.playingTeams;
      const firstBat = this.isTargetSet ? this.bowlingTeam : this.battingTeam;
      return [
        firstBat,
        ...this.playingTeams.filter((t) => t.name != firstBat.name),
      ];
    },
    wicketsFallen() {
      return this.batters.filter(
        (b) => b.team == this.battingTeam.name && b.isOut
      ).length;
    },
    ballsLeft() {
      return Math.max(
        this.maxOvers * 6 - this.totalBalls(this.battingTeam.name),
        0
      );
    },
    target() {
      return this.totalRun(this.bowlingTeam.name) + 1;
    },
    wonBy() {
      if (this.isMatchWon) {
        const teamRuns = this.playingTeams.map((team) => {
          return {
            teamName: team.name,
            run: this.totalRun(team.name),
          };
        });
        const [a, b] = teamRuns;
        if (a.run === b.run) return "tie (no winner)";
        return a.run > b.run ? a.teamName : b.teamName;
      }
    },
  },
  methods: {
    switchInnings() {
      this.selectedBattingNow = this.playingTeams.find(
        (team) => team.name != this.selectedBattingNow
      ).name;
      this.setBattingTeam();
      this.isTargetSet = true;
      this.updateState();
    },
    refreshForNewMatch() {
      this.playingTeams = JSON.parse(sessionStorage.getItem("playingTeams"));
      this.maxOvers = JSON.parse(sessionStorage.getItem("maxOvers")) ?? this.maxOvers;
      localStorage.setItem("maxOvers", JSON.stringify(this.maxOvers));
      localStorage.setItem("playingTeams", JSON.stringify(this.playingTeams));
      localStorage.removeItem("scorecard");
      this.matchOngoing = false;
      this.selectedBattingNow = "";
      this.battingTeam = "";
      this.batters = [];
      this.bowlers = [];
      this.players = [];
      this.selectedBatter = "";
      this.selectedBowler = "";
      this.selectedScores = [];
      this.scores = [];
      this.scoreUpdates = [];
      this.showScorecard = false;
      this.isTargetSet = false;
      this.isMatchWon = false;
      this.endedManually = false;
      this.showMatchResult = false;
    },
    setBattingTeam() {
      this.selectedBatter = "";
      this.selectedBowler = "";
      this.battingTeam = this.playingTeams.find(
        (team) => team.name == this.selectedBattingNow
      );
    },
    savePlayingTeams() {
      localStorage.setItem("playingTeams", JSON.stringify(this.playingTeams));
      // In a tournament, keep the full team list in sync so names added
      // during this match are available for the next ones.
      const tournamentTeams = JSON.parse(localStorage.getItem("tournamentTeams"));
      if (tournamentTeams) {
        this.playingTeams.forEach((played) => {
          const team = tournamentTeams.find((t) => t.name == played.name);
          if (team) team.players = [...played.players];
        });
        localStorage.setItem("tournamentTeams", JSON.stringify(tournamentTeams));
      }
    },
    // Puts a new player name into the first empty slot of the team.
    addPlayerToTeam(team, rawName) {
      const name = rawName.trim();
      const exists = this.playingTeams.some((t) =>
        t.players.some((p) => p.trim().toLowerCase() == name.toLowerCase())
      );
      if (exists) {
        this.toastr$.error("A player named '" + name + "' already exists.");
        return null;
      }
      const slot = team.players.findIndex((p) => p.trim() === "");
      if (slot == -1) {
        this.toastr$.error("All player slots of " + team.name + " are used.");
        return null;
      }
      team.players[slot] = name;
      this.savePlayingTeams();
      return name;
    },
    selectBatter(player) {
      this.newBatterName = "";
      if (this.batsmanInPitch.length < 2) {
        this.selectedBatter = player;
      } else {
        this.toastr$.error("Two batsman already in pitch.");
      }
    },
    setBatters() {
      if (this.newBatterName.trim() !== "") {
        if (this.batsmanInPitch.length >= 2) {
          this.toastr$.error("Two batsman already in pitch.");
          return;
        }
        const name = this.addPlayerToTeam(this.battingTeam, this.newBatterName);
        if (!name) return;
        this.selectedBatter = name;
        this.newBatterName = "";
      }
      if (!this.selectedBatter) {
        this.toastr$.error("Choose or type a batter name.");
        return;
      }
      if (!this.batters.some((batter) => batter.name == this.selectedBatter)) {
        this.batters.push({
          name: this.selectedBatter,
          run: 0,
          balls: 0,
          isOut: false,
          outBy: "",
          team: this.battingTeam.name,
        });
        this.matchOngoing = true;
      }
      if (this.batsmanInPitch.length >= 2) {
        document.getElementById("close-choose-batters").click();
      }
      if (this.canSetScore) {
        this.showScorecard = true;
      }
    },
    selectBowler(player) {
      this.newBowlerName = "";
      this.selectedBowler = player;
    },
    setBowlers() {
      if (this.newBowlerName.trim() !== "") {
        const name = this.addPlayerToTeam(this.bowlingTeam, this.newBowlerName);
        if (!name) return;
        this.selectedBowler = name;
        this.newBowlerName = "";
      }
      if (!this.selectedBowler) {
        this.toastr$.error("Choose or type a bowler name.");
        return;
      }
      if (!this.bowlers.some((bowler) => bowler.name == this.selectedBowler)) {
        this.bowlers.push({
          name: this.selectedBowler,
          balls: 0,
          run: 0,
          wickets: 0,
          team: this.bowlingTeam.name,
        });
      }
      document.getElementById("close-choose-bowler").click();
      if (this.canSetScore) {
        this.showScorecard = true;
      }
    },
    addScore(item) {
      if (!this.selectedScores.includes(item)) {
        this.selectedScores.push(item);
      }
    },
    undoScore() {
      this.selectedScores = [];
    },
    setScore() {
      this.adjustDeliveryCount();
      this.addToLastDelivery();
      this.addDeliveryToScore();
      this.updateBatterRun();
      this.updateBowlerRun();
      this.checkSwitchBatsman();
      this.checkOverEnd();
      this.checkMatchEnd();
      this.updateState();
      this.selectedScores = [];

      document.getElementById("close-set-score").click();
    },
    addDeliveryToScore() {
      const deliveryId = Date.now() + "-" + this.scoreUpdates.length;
      const hits = this.selectedScores.map((score) => {
        return {
          ...score,
          deliveryId,
          runBy: this.selectedBatter,
          bowlBy: this.selectedBowler,
          team: this.battingTeam.name,
        };
      });

      hits.forEach((hit) => {
        this.scores.push(hit);
      });
    },
    updateBatterRun() {
      this.batters = this.batters.map((batsman) => {
        return {
          ...batsman,
          run: 0,
          balls: 0,
          isOut: false,
          outBy: "",
        };
      });
      this.scores.forEach((r) => {
        if (r.isRunByBatsman) {
          this.batters = this.batters.map((batsman) => {
            if (batsman.name == r.runBy) {
              return { ...batsman, run: batsman.run + r.run };
            } else {
              return { ...batsman };
            }
          });
        }
        if (r.isBall) {
          this.batters = this.batters.map((batsman) => {
            if (batsman.name == r.runBy) {
              return { ...batsman, balls: batsman.balls + 1 };
            } else {
              return { ...batsman };
            }
          });
        }
        if (r.isOut) {
          this.batters = this.batters.map((batsman) => {
            if (batsman.name == r.runBy) {
              return {
                ...batsman,
                outBy: r.bowlBy,
                isOut: true,
              };
            } else {
              return { ...batsman };
            }
          });
        }
      });
    },
    updateBowlerRun() {
      this.bowlers = this.bowlers.map((bowler) => {
        return {
          ...bowler,
          run: 0,
          balls: 0,
          wickets: 0,
        };
      });
      this.scores.forEach((r) => {
        if (r.isRunByBowler) {
          this.bowlers = this.bowlers.map((bowler) => {
            if (bowler.name == r.bowlBy) {
              return { ...bowler, run: bowler.run + r.run };
            } else {
              return { ...bowler };
            }
          });
        }
        if (r.isBall) {
          this.bowlers = this.bowlers.map((bowler) => {
            if (bowler.name == r.bowlBy) {
              return { ...bowler, balls: bowler.balls + 1 };
            } else {
              return { ...bowler };
            }
          });
        }
        if (r.isOut) {
          this.bowlers = this.bowlers.map((bowler) => {
            if (bowler.name == r.bowlBy && r.show != "ro") {
              return { ...bowler, wickets: bowler.wickets + 1 };
            } else {
              return { ...bowler };
            }
          });
        }
      });
    },
    checkMatchEnd() {
      const allOut = this.isAllOut;
      const targetReached =
        this.totalRun(this.battingTeam.name) >
        this.totalRun(this.bowlingTeam.name);
      if (
        this.isTargetSet &&
        (targetReached || allOut || this.inningsOverLimit)
      ) {
        this.isMatchWon = true;
      } else if (this.firstInningsDone) {
        this.toastr$.info("Innings complete. Switch innings to continue.");
      }
    },
    tabFontSize(name) {
      // Both team tabs share one row, so shrink long names to fit.
      const len = name.length;
      if (len <= 9) return "1rem";
      if (len <= 12) return "0.9rem";
      if (len <= 16) return "0.8rem";
      if (len <= 20) return "0.7rem";
      return "0.62rem";
    },
    pressStart(event) {
      // Long press (1s) shows the button's tooltip.
      const el = event.currentTarget;
      this.longPressed = false;
      clearTimeout(this.pressTimer);
      this.pressTimer = setTimeout(() => {
        this.longPressed = true;
        const tip = Tooltip.getOrCreateInstance(el, {
          title: "Undo last score",
          trigger: "manual",
          placement: "top",
        });
        tip.show();
        setTimeout(() => tip.hide(), 1800);
      }, 1000);
    },
    pressEnd() {
      clearTimeout(this.pressTimer);
    },
    undoClick() {
      if (this.longPressed) {
        this.longPressed = false;
        return;
      }
      this.undoPrevScore();
    },
    endMatch() {
      this.isMatchWon = true;
      this.endedManually = true;
      this.updateState();
    },
    resumeMatch() {
      this.isMatchWon = false;
      this.endedManually = false;
      this.showMatchResult = false;
      this.updateState();
    },
    adjustDeliveryCount() {
      if (
        this.selectedScores.some((score) => ["wd", "nb"].includes(score.show))
      ) {
        this.selectedScores = this.selectedScores.map((s) => {
          return { ...s, isBall: false };
        });
      }
    },
    addToLastDelivery() {
      const show = this.selectedScores.map((s) => s.show).join(" ");
      this.scoreUpdates.push(show);
    },
    markOnCurrentBatsman(batsman) {
      return this.selectedBatter == batsman ? " *" : "";
    },
    checkSelectableScores(item) {
      return (
        this.selectedScores.includes(item) ||
        this.selectedScores.some((score) => {
          return [".", "w", "ro"].includes(score.show);
        }) ||
        this.selectedScores.some((score) => {
          return score.isBall && (item.isBall || item.show == "wd");
        }) ||
        this.selectedScores.some((score) => {
          return (
            score.show == "wd" &&
            [".", "1", "2", "3", "4", "5", "6", "nb"].includes(item.show)
          );
        }) ||
        this.selectedScores.some((score) => {
          return score.show == "nb" && [".", "wd", "w"].includes(item.show);
        })
      );
    },
    checkSwitchBatsman() {
      if (
        this.selectedScores.some((score) =>
          ["1", "3", "5", "1b", "3b", "5b"].some((s) => s == score.show)
        )
      ) {
        this.switchBatter();
      }
    },
    checkOverEnd() {
      // Strike changes at the end of every over (after a legal delivery).
      const legalBall = this.selectedScores.some((score) => score.isBall);
      const balls = this.totalBalls(this.bowlingTeam.name);
      if (legalBall && balls > 0 && balls % 6 == 0) {
        this.switchBatter();
      }
    },
    switchBatter() {
      let nonStrike = this.batsmanInPitch.find((batter) => {
        return batter.name != this.selectedBatter && !batter.isOut;
      });
      if (nonStrike) {
        this.selectedBatter = nonStrike.name;
      }
    },
    undoPrevScore() {
      if (this.scores.length == 0) {
        return;
      }
      this.isMatchWon = false;
      this.endedManually = false;
      // Remove every hit that belongs to the last delivery (e.g. "wd" + "4").
      const lastId = this.scores[this.scores.length - 1].deliveryId;
      while (
        this.scores.length &&
        this.scores[this.scores.length - 1].deliveryId === lastId
      ) {
        this.scores.pop();
      }
      this.scoreUpdates.pop();
      this.updateBatterRun();
      this.updateBowlerRun();
      this.updateState();
    },
    totalRun(team) {
      return this.scores
        .filter((s) => s.team == team)
        .reduce((sum, item) => sum + item.run, 0);
    },
    extraRun(team) {
      return this.scores
        .filter((s) => s.team == team && !s.isRunByBatsman)
        .reduce((sum, item) => sum + item.run, 0);
    },
    totalBalls(team) {
      return this.bowlers
        .filter((s) => s.team != team)
        .reduce((sum, item) => sum + item.balls, 0);
    },
    totalOvers(team) {
      return (
        Math.floor(this.totalBalls(team) / 6) +
        "." +
        (this.totalBalls(team) % 6)
      );
    },
    runRate(team) {
      const balls = this.totalBalls(team);
      return balls ? (this.totalRun(team) / balls) * 6 : 0;
    },
    updateState() {
      let scorecard = {
        batters: this.batters,
        bowlers: this.bowlers,
        battingTeam: this.battingTeam,
        selectedBatter: this.selectedBatter,
        selectedBowler: this.selectedBowler,
        scores: this.scores,
        scoreUpdates: this.scoreUpdates,
        isTargetSet: this.isTargetSet,
        isMatchEnd: this.isMatchWon,
        endedManually: this.endedManually,
        maxOvers: this.maxOvers,
      };
      localStorage.setItem("scorecard", JSON.stringify(scorecard));
    },
    loadState() {
      let savedScorecard = JSON.parse(localStorage.getItem("scorecard"));
      if (savedScorecard) {
        this.batters = savedScorecard.batters;
        this.bowlers = savedScorecard.bowlers;
        this.battingTeam =
          this.playingTeams?.find(
            (team) => team.name == savedScorecard.battingTeam?.name
          ) ?? savedScorecard.battingTeam;
        this.selectedBattingNow = savedScorecard.battingTeam?.name ?? "";
        this.selectedBatter = savedScorecard.selectedBatter;
        this.selectedBowler = savedScorecard.selectedBowler;
        this.scores = savedScorecard.scores ?? [];
        this.scoreUpdates = savedScorecard.scoreUpdates ?? [];
        this.matchOngoing = true;
        this.showScorecard = true;
        this.isTargetSet = savedScorecard.isTargetSet;
        this.maxOvers = savedScorecard.maxOvers ?? this.maxOvers;
        this.isMatchWon = savedScorecard.isMatchEnd ?? false;
        this.endedManually = savedScorecard.endedManually ?? false;
        this.checkMatchEnd();
      }
    },
    showMatchResultModal() {
      this.showMatchResult = true;
    },
    resultText() {
      if (this.wonBy.startsWith("tie")) return "Match tied";
      const chaser = this.battingTeam;
      if (this.wonBy == chaser.name) {
        const outs = this.batters.filter(
          (b) => b.team == chaser.name && b.isOut
        ).length;
        const left = chaser.players.length - 1 - outs;
        return `${chaser.name} won by ${left} wicket${left == 1 ? "" : "s"}`;
      }
      const diff =
        this.totalRun(this.wonBy) -
        this.totalRun(
          this.playingTeams.find((t) => t.name != this.wonBy).name
        );
      return `${this.wonBy} won by ${Math.abs(diff)} run${Math.abs(diff) == 1 ? "" : "s"}`;
    },
    async exportBanner() {
      const teams = this.playingTeams.map((team) => {
        const batters = this.batters.filter((b) => b.team == team.name);
        return {
          name: team.name,
          total: this.totalRun(team.name),
          wickets: batters.filter((b) => b.isOut).length,
          overs: this.totalOvers(team.name),
          extras: this.extraRun(team.name),
          runRate: this.runRate(team.name).toFixed(2),
          batters: batters.map((b) => ({
            label: b.name + (b.isOut ? "" : " *"),
            run: b.run,
            balls: b.balls,
            sr: b.balls ? ((b.run / b.balls) * 100).toFixed(2) : "0.00",
          })),
          bowlers: this.bowlers
            .filter((b) => b.team != team.name)
            .map((b) => ({
              name: b.name,
              overs: Math.floor(b.balls / 6) + "." + (b.balls % 6),
              run: b.run,
              wickets: b.wickets,
              econ: b.balls ? ((b.run / b.balls) * 6).toFixed(2) : "0.00",
            })),
        };
      });
      try {
        const message = await exportScorecardImage({
          result: this.resultText(),
          teams,
        });
        this.toastr$.success(message);
      } catch (e) {
        this.toastr$.error("Could not save image: " + (e?.message ?? e));
      }
    },
    exportToJson() {
      let scorecard = {
        batters: this.batters,
        bowlers: this.bowlers,
      };
      const blob = new Blob([JSON.stringify(scorecard, null, 2)], {
        type: "application/json",
      });
      saveAs(blob, "scorecard-" + Math.floor(Math.random() * 100) + ".json");
    },
  },
  created() {
    Object.keys(sessionStorage).forEach((key) => {
      localStorage.setItem(key, sessionStorage.getItem(key));
    });
    this.matchOngoing = JSON.parse(localStorage.getItem("hasOngoingMatch"));
    this.tournamentOngoing = JSON.parse(
      localStorage.getItem("hasOngoingTournament")
    );
    if (!this.matchOngoing && !this.tournamentOngoing) {
      this.toastr$.error("Please start a new match or a tournament!");
      this.$router.push({
        name: "Home",
      });
    } else if (this.tournamentOngoing) {
      this.tournamentTeams =
        JSON.parse(localStorage.getItem("tournamentTeams")) ?? [];
    }

    this.playingTeams = JSON.parse(localStorage.getItem("playingTeams"));
    this.maxOvers = JSON.parse(localStorage.getItem("maxOvers"));

    if (this.matchOngoing || this.tournamentOngoing) {
      this.loadState();
      sessionStorage.clear();
    }
  },
};
</script>
