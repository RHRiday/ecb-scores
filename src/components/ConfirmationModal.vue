<template>
  <!-- A button that opens a simple "are you sure?" modal. Emits `confirm` when accepted. -->
  <button type="button" :class="triggerClass || 'btn btn-info'" @click="openModal">
    <fa-icon :icon="triggerIcon || 'toggle-on'" /> {{ triggerLabel }}
  </button>
  <div class="modal fade" ref="confirmModal">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">{{ header }}</h5>
        </div>
        <div class="modal-body" v-if="message">
          <p class="mb-0 text-dark">{{ message }}</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" @click="closeModal">
            Close
          </button>
          <button type="button" class="btn" :class="confirmClass || 'btn-success'" @click="confirm">
            {{ confirmLabel || "Confirm" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { Modal } from "bootstrap";

export default {
  emits: ["confirm"],
  props: {
    header: String,
    message: String,
    confirmLabel: String,
    confirmClass: String,
    triggerLabel: String,
    triggerIcon: String,
    triggerClass: String,
  },
  data() {
    return { modal: null };
  },
  mounted() {
    this.modal = new Modal(this.$refs.confirmModal, {
      backdrop: "static",
      keyboard: false,
    });
  },
  methods: {
    openModal() {
      this.modal.show();
    },
    closeModal() {
      document.activeElement?.blur();
      this.modal.hide();
    },
    confirm() {
      this.$emit("confirm");
      this.closeModal();
    },
  },
};
</script>
