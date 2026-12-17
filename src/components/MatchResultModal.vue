<template>
  <!-- Opens itself on mount. Shows the result and lets the user save teams,
       download the scoresheet and move on to the next match. -->
  <div class="modal fade" ref="resultModal">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">{{ header }}</h5>
        </div>
        <NextMatchSetup v-if="choosingNextMatch" @start="startNextMatch" />
        <div class="modal-body" v-else>
          <p class="mb-2 text-dark">Save both teams (with their players) to quickly reuse them in future matches?</p>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-outline-primary flex-fill" :disabled="teamsSaved"
              @click="saveCurrentTeams">
              {{ teamsSaved ? "Teams saved" : "Save teams" }}
            </button>
            <button type="button" class="btn btn-outline-info flex-fill" @click="$emit('export-json')">
              <fa-icon icon="upload" /> Download scoresheet
            </button>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" @click="closeModal">
            Close
          </button>
          <button v-if="!choosingNextMatch" type="button" class="btn btn-success" @click="goNext">
            Next match
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { Modal } from "bootstrap";
import NextMatchSetup from "./NextMatchSetup.vue";
import { saveTeams, clearAppState } from "../plugins/savedTeams.js";

export default {
  components: { NextMatchSetup },
  emits: ["next-match", "hide-result", "export-json"],
  props: {
    header: String,
  },
  data() {
    return {
      modal: null,
      choosingNextMatch: false,
      teamsSaved: false,
    };
  },
  mounted() {
    this.modal = new Modal(this.$refs.resultModal, {
      backdrop: "static",
      keyboard: false,
    });
    this.modal.show();
  },
  methods: {
    closeModal() {
      document.activeElement?.blur();
      this.$emit("hide-result");
      this.modal.hide();
    },
    saveCurrentTeams() {
      const teams = JSON.parse(localStorage.getItem("playingTeams")) ?? [];
      saveTeams(teams);
      this.teamsSaved = true;
      this.toastr$.success("Teams saved.");
    },
    goNext() {
      if (JSON.parse(localStorage.getItem("hasOngoingMatch"))) {
        // Single match: start over from the new match page.
        this.closeModal();
        clearAppState();
        this.$router.push({ name: "NewMatch" });
      } else if (JSON.parse(localStorage.getItem("hasOngoingTournament"))) {
        // Tournament: pick the next two teams right here.
        this.choosingNextMatch = true;
      }
    },
    startNextMatch() {
      this.$emit("next-match");
      this.choosingNextMatch = false;
      this.closeModal();
    },
  },
};
</script>
