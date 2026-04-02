<template>
  <li class="thumbnail-link thumbnail-link__cta widget-span span4" :class="setStyles()">
    <div v-html="html"></div>
  </li>
</template>

<script>
export default {
  props: {
    html: {
      type: String
    },
    styles: {
      type: Object
    }
  },
  computed: {
  },
  methods: {
    setStyles() {
      let styles = "image-fit--" + this.styles.image.image_fit;

      if (this.styles.animation !== 'none') {
        styles = styles + ' animate animate--fade-' + this.styles.animation
      }

      if (this.styles.image.hover_animation !== 'none') {
        styles = styles + " image-hover--" + this.styles.image.hover_animation
      }

      return styles
    }
  },
  mounted: function() {
    const element = this.$el;

    window.themeUtility.animate([element]);
  }
}
</script>
