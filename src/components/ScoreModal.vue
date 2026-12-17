<template>
  <div :aria-details="header" :class="tile ? 'fn-wrap' + (secondButtonClass == 'warning' ? ' fn-square' : '') : 'col-auto'">
    <button
      type="button"
      :class="tile ? 'btn fn-btn btn-' + secondButtonClass : 'btn btn-' + secondButtonClass"
      @click="openModal"
      :disabled="!modalCondition"
    >
      <template v-if="tile">
        <span class="fn-label">{{ label }}</span>
        <span class="fn-icons">
          <template v-for="(icon, index) in tooltipIcons" :key="index">
            <fa-icon :icon="icon" /><span v-if="index < tooltipIcons.length - 1"> &nbsp; </span>
          </template>
        </span>
      </template>
      <button-tooltip v-else :header="header" :icons="tooltipIcons" />
    </button>
    <div class="modal fade" ref="scoreModal">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ header }}</h5>
            <button
              type="button"
              class="btn-close"
              :id="'close-' + slugify(header)"
              @click="closeModal"
            ></button>
          </div>
          <div class="modal-body">
            <div class="row gy-2 justify-content-center">
              <slot name="selectOption"></slot>
            </div>
          </div>
          <div class="modal-footer">
            <slot name="setOptions"></slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import _ from "lodash";
import ButtonTooltip from "./ButtonTooltip.vue";
import { Modal } from "bootstrap";

export default {
  components: { ButtonTooltip },
  data() {
    return {
      modal: null,
    };
  },
  mounted() {
    this.modal = new Modal(this.$refs.scoreModal, {
      backdrop: "static",
      keyboard: false,
    });
  },
  props: {
    header: {
      type: String,
      required: true,
    },
    modalCondition: {
      required: true,
    },
    tooltipIcons: {
      type: Array,
      required: true,
    },
    tile: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: "",
    },
    secondButtonClass: {
      type: String,
      required: true,
    },
  },
  methods: {
    slugify(str) {
      return _.kebabCase(str);
    },
    openModal() {
      this.modal.show();
    },
    closeModal() {
      document.activeElement?.blur();
      this.modal.hide();
    },
  },
};
</script>
