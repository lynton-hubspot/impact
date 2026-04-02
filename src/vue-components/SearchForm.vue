<template>
  <form class="search-form"
        @submit.prevent="handleSubmit"
        @keydown.esc="handleReset">
    <div class="search-form__inner container"
      role="search">
      <label class="search-form__label screen-reader-text" :for="id">{{ label }}</label>
      <input type="search"
        class="search-form__input"
        :value="value"
        :id="id"
        name="term"
        :placeholder="label"
        @input="handleInput">

      <button class="search-form__clear" type="reset" @click="handleReset" v-if="value.length > 0">
        <span class="screen-reader-text">{{ clearLabel }}</span>
      </button>

      <button class="search-form__submit" type="submit">
        <span class="screen-reader-text">{{ submitLabel }}</span>
        <svg xmlns="http://www.w3.org/2000/svg" class="theme-icon theme-icon--search" viewBox="0 0 16.414 16.414" aria-hidden="true" focusable="false">
          <g transform="translate(-2 -2)">
            <circle cx="5.5" cy="5.5" r="5.5" transform="translate(3 3)"></circle>
            <line x1="4.35" y1="4.35" transform="translate(12.65 12.65)"></line>
          </g>
        </svg>
      </button>

       <slot></slot>
    </div>
  </form>
</template>

<script>
export default {
  name: 'SearchForm',
  props: {
    value: {
      type: String
    },
    id: {
      type: String,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    submitLabel: {
      type: String,
      required: true
    },
    clearLabel: {
      type: String,
      required: true
    }
  },
  methods: {
    handleInput($event) {
      this.$emit('input', $event.target.value);
    },
    handleSubmit($event) {
      this.$emit('submit', this.value);
    },
    handleReset($event) {
      this.$emit('reset');
    }
  }
};
</script>
