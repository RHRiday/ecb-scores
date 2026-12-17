<template>
  <!-- Tournament only: pick the two teams and overs for the next match. -->
  <div class="modal-body">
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
        <label class="form-label fw-semibold">Overs per innings</label>
        <input type="number" min="1" step="1" class="form-control" placeholder="For example: 10"
          v-model.number="maxOvers" />
      </div>
      <div class="col-md-3 col-lg-2 d-grid my-2">
        <button type="button" class="btn btn-outline-success" @click="startMatch">
          Start match
        </button>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  emits: ["start"],
  data() {
    return {
      playingTeams: JSON.parse(localStorage.getItem("playingTeams")) ?? [],
      allTeams: JSON.parse(localStorage.getItem("tournamentTeams")) ?? [],
      maxOvers: JSON.parse(localStorage.getItem("maxOvers")),
    };
  },
  methods: {
    startMatch() {
      const namedTeams = this.playingTeams.filter(
        (team) => team.name.trim() !== ""
      );
      const teamNames = this.playingTeams.map((team) => team.name);
      const isDuplicate = new Set(teamNames).size !== namedTeams.length;

      if (!Number.isInteger(this.maxOvers) || this.maxOvers < 1) {
        this.toastr$.error("Set the number of overs per innings.");
      } else if (namedTeams.length !== 2) {
        this.toastr$.error("You must select 2 teams to start game.");
      } else if (isDuplicate) {
        this.toastr$.error("Two teams are same!");
      } else {
        this.saveState();
        this.$emit("start");
      }
    },
    saveState() {
      localStorage.removeItem("scorecard");
      sessionStorage.setItem("playingTeams", JSON.stringify(this.playingTeams));
      sessionStorage.setItem("maxOvers", JSON.stringify(this.maxOvers));
    },
  },
};
</script>
