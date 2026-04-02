<template>
  <li class="thumbnail-link widget-span span4 click-control-item" :class="setStyles()">
    <div class="thumbnail-link__image">
      <img
        v-if="hasImage"
        v-bind="mappedImage"
        loading="lazy"
        class="image-hover--image"
      >
    </div>
    <p class="thumbnail-link__category card-tag" v-if="hasTags">
      {{ displayTags }}
    </p>
    <h3 class="thumbnail-link__title h6">
      <a :href="url" v-if="url" class="click-control-element">{{ name }}</a>
      <span v-else>{{ name }}</span>
    </h3>
    <div v-if="description" v-html="description"></div>
  </li>
</template>

<script>
export default {
  props: {
    name: {
      type: String,
      required: true
    },
    url: {
      type: String
    },
    image: {
      type: Object
    },
    date: {
      type: String
    },
    tags: {
      type: Array,
      default() {
        return [];
      }
    },
    description: {
      type: String
    },
    cta: {
      type: Object
    },
    styles: {
      type: Object
    }
  },
  computed: {
    hasTags() {
      return this.date || (this.tags && this.tags.length > 0);
    },
    displayTags() {
      if (!this.hasTags) return '';
      const items = [...this.tags];
      if (this.date) items.splice(0, 0, this.date);
      return items.join(' | ');
    },
    hasImage() {
      return this.image?.src || this.image?.url;
    },
    mappedImage() {
      if (!this.image) return null;
      return {
        width: this.image.width,
        height: this.image.height,
        alt: '',
        src: this.image.src || this.image.url
      };
    }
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

    window.themeUtility.clickControl([element]);
    window.themeUtility.animate([element]);
  }
}
</script>
