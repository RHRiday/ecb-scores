<template>
  <div class="container mt-3">
    <h3>Saved teams</h3>
    <p v-if="!teams.length" class="text-muted">
      No saved teams yet. After a match ends you can save its teams to reuse them later.
    </p>
    <div class="row gy-3">
      <div class="col-md-6" v-for="(team, index) in teams" :key="team.name">
        <div class="card">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span class="fw-bold" v-if="editIndex !== index">{{ team.name }}</span>
            <input v-else type="text" class="form-control form-control-sm me-2" v-model="draft.name"
              placeholder="Team name" />
            <span class="badge bg-secondary" v-if="editIndex !== index">
              {{ team.players.length }} players
            </span>
          </div>
          <div class="card-body">
            <ol class="mb-0 ps-3" v-if="editIndex !== index">
              <li v-for="player in team.players">{{ player }}</li>
              <li v-if="!team.players.length" class="list-unstyled text-muted">No players saved.</li>
            </ol>
            <div v-else>
              <div class="input-group mb-1" v-for="(player, i) in draft.players" :key="i">
                <input type="text" class="form-control" v-model="draft.players[i]"
                  :placeholder="'Player name #' + (i + 1)" />
                <button type="button" class="btn btn-outline-danger" @click="draft.players.splice(i, 1)">
                  &times;
                </button>
              </div>
              <button type="button" class="btn btn-sm btn-outline-info mt-1" @click="draft.players.push('')">
                <fa-icon icon="plus" /> Add player
              </button>
            </div>
          </div>
          <div class="card-footer d-flex gap-2 justify-content-end">
            <template v-if="editIndex !== index">
              <button type="button" class="btn btn-sm btn-secondary" @click="startEdit(index)">
                <fa-icon icon="pen-to-square" /> Edit
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger" @click="removeTeam(index)">
                Delete
              </button>
            </template>
            <template v-else>
              <button type="button" class="btn btn-sm btn-success" @click="saveEdit(index)">
                <fa-icon icon="check" /> Save
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" @click="editIndex = null">
                Cancel
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Dialog } from "@capacitor/dialog";
import { getSavedTeams, writeSavedTeams } from "../plugins/savedTeams.js";

export default {
  data() {
    return {
      teams: getSavedTeams(),
      editIndex: null,
      draft: { name: "", players: [] },
    };
  },
  methods: {
    startEdit(index) {
      this.editIndex = index;
      this.draft = {
        name: this.teams[index].name,
        players: [...this.teams[index].players],
      };
    },
    saveEdit(index) {
      const name = this.draft.name.trim();
      const players = this.draft.players
        .map((p) => p.trim())
        .filter((p) => p !== "");
      if (!name) {
        this.toastr$.error("Team name cannot be empty.");
        return;
      }
      const nameTaken = this.teams.some(
        (t, i) => i !== index && t.name.toLowerCase() == name.toLowerCase()
      );
      if (nameTaken) {
        this.toastr$.error("A saved team named '" + name + "' already exists.");
        return;
      }
      const lower = players.map((p) => p.toLowerCase());
      if (new Set(lower).size !== lower.length) {
        this.toastr$.error("Player names must be unique.");
        return;
      }
      this.teams[index] = { name, players };
      writeSavedTeams(this.teams);
      this.editIndex = null;
      this.toastr$.success("Team updated.");
    },
    async removeTeam(index) {
      const { value } = await Dialog.confirm({
        title: "Delete team",
        message: "Delete '" + this.teams[index].name + "' from saved teams?",
        okButtonTitle: "Delete",
        cancelButtonTitle: "Cancel",
      });
      if (value) {
        this.teams.splice(index, 1);
        writeSavedTeams(this.teams);
        this.editIndex = null;
      }
    },
  },
};
</script>
