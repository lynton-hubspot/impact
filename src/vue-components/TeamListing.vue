<script>
  $(".team-listing__list").each(function(index) {
    var module_id = $(this).attr('data-id');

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
      methods: {
        classes(member, index) {
          let classes = "team-listing__member widget-span span" + this.settings.span

          if (member.link) {
            classes = classes + " click-control-item"
          }

          if (this.settings.styles.team_member.animation != "none") {
            classes = classes + " animate animate--fade-" +  this.settings.styles.team_member.animation + " animate--delay-" + index
          }

          return classes
        }
      },
      mounted() {
        window.themeUtility.clickControl();
      }
    });
  });
</script>