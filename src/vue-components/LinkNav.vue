<template>
<div :class="classes"
    @focusout="handleFocusOut"
    @keydown="handleKeydown"
  >
    <button class="link-nav__toggle"
        @click="handleToggleClick"
        :aria-controls="id"
        aria-haspopup="true"
        :aria-pressed="active"
        :aria-describedby="labelId"
        ref="toggle"
      >
        {{ label }} <span v-html="dropdownIcon"></span>
    </button>

    <ul class="link-nav__options" ref="options" :class="classes" @focusout="handleFocusOut" @keydown="handleKeydown">
      <li>
        <button @click="handleViewAll" :class="{'active' : value === null}">
          {{ strings.view_all }}
          <span class="screen-reader-text">({{ label }})</span>
        </button>
      </li>
      <li v-for="option, index in mappedOptions" :key="index">
        <button @click="handleOptionClick(option.option)" :class="option.class">
          {{ option.name }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  props: {
    id: {
      type: String,
      required: true
    },
    name: {
      type: String
    },
    labelId: {
      type: String
    },
    label: {
      type: String,
      required: true
    },
    dropdownIcon: {
      type: String
    },
    options: {
      type: Array
    },
    value: {
      type: [Object, Array, null]
    },
    strings: {
      type: Object,
      default() {
        return {
          view_all: 'All'
        }
      }
    }
  },
  data() {
    return {
      active: false
    }
  },
  watch: {
    active(newActive) {
      if (newActive) {
        Vue.nextTick(() => {
          const focusable = window.themeUtility.getFocusable(this.$refs.options);
          focusable[0]?.focus();
        });
      }
    }
  },
  computed: {
    mappedOptions() {
      return this.options.map((option, index) => {
        return {
          ...option,
          option,
          id: `${this.id}-${index}`,
          class: this.value && (option.name === (this.value.name || this.value[0].name)) ? 'active' : ''
        }
      });
    },
    selectedValueLabel() {
      if (!this.value) return '';
      const value = [this.value];
      return value.map(item => item.name).join(', ');
    },
    classes() {
      return {
        'link-nav': true,
        'link-nav--active': this.active
      }
    }
  },
  methods: {
    valuesEqual(a, b) {
      if (a === b) return true;
      if ((a === null && b !== null) || (a !== null && b === null)) return false;
      if (a.length !== b.length) return false;
      return a.filter(aItem => {
        return b.find(bItem => aItem.id === bItem.id);
      }).length === a.length;
    },
    handleToggleClick() {
      this.active = !this.active;
    },
    handleFocusOut() {
      requestAnimationFrame(() => {
        if (document.activeElement && this.$el !== document.activeElement && !this.$el.contains(document.activeElement) && !document.activeElement.contains(this.$el)) this.active = false;
      });
    },
    handleClickOutside($event) {
      if (!this.$el.contains($event.target)) this.active = false;
    },
    handleOptionClick(option) {
      this.$emit('input', option);
      this.active = false;
    },
    handleViewAll() {
      this.$emit('input', null);
      this.active = false;
    },
    handleKeydown($event) {
      if (!this.active) return;
      switch ($event.code) {
        case 'ArrowDown':
        case 'ArrowUp':
          $event.preventDefault();
          const buttons = this.$refs.options.querySelectorAll('button, input');
          const currentFocusedIndex = [...buttons].indexOf(document.activeElement);
          const direction = $event.code === 'ArrowUp' ? -1 : 1;
          let newIndex = currentFocusedIndex + direction;
          if (newIndex < 0) newIndex = buttons.length - 1;
          if (newIndex > buttons.length - 1) newIndex = 0;
          buttons[newIndex].focus();
          return;
        case 'Escape':
          this.active = false;
          this.$refs.toggle.focus();
          return;
      }
    }
  },
  mounted() {
    window.addEventListener('click', this.handleClickOutside);
  },
  destroyed() {
    window.removeEventListener('click', this.handleClickOutside);
  }
}
</script>