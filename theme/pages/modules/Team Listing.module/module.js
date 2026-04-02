var listings = document.querySelectorAll(".team-listing__list");

Array.from(listings).forEach(function(listing, key) {
  var module_id = listing.getAttribute('data-id');

  var teamListing = new Vue({
    el: ".team-listing__list[data-id='" + module_id + "']",
    components: {
      LinkNav: window.LinkNav.default
    },
    data: {
      settings: window["settings-" + module_id],
      members: window["members-" + module_id],
      categories: window["categories" + module_id],
      filter: null,
      mobileOpen: false
    },
    watch: {
      filter() {
        setTimeout(function() {
          window.themeUtility.clickControl();
          window.themeUtility.animate();
        }, 100);
      }
    },
    methods: {
      classes(member, index) {
        let classes = "team-listing__member widget-span span" + this.settings.span

        if (member.link) {
          classes = classes + " click-control-item"
        }

        if (this.settings.styles.team_member.animation != "none") {
          classes = classes + " animate animate--fade-" +  this.settings.styles.team_member.animation

          if (!this.settings.addFilter) {
            classes = classes + " animate--delay-" + index
          }
        }

        return classes
      },
      filterClasses(category) {
        return {
          'link-nav': true,
          'link-nav--active': category.active
        }
      },
      handleFocusOut() {
        requestAnimationFrame(() => {
          if (document.activeElement && this.$el !== document.activeElement && !this.$el.contains(document.activeElement) && !document.activeElement.contains(this.$el)) category.active = false;
        });
      },
      handleKeydown($event) {
        if (!category.active) return;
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
            category.active = false;
            this.$refs.toggle.focus();
            return;
        }
      },
      handleToggleClick(category) {
        category.active = !category.active;
      }
    },
    mounted() {
      window.themeUtility.clickControl();
    }
  });
});