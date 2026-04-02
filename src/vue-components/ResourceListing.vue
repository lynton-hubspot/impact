<template>
  <div class="resource-listing thumbnail-links-wrapper">
    <div class="thumbnail-links-wrapper__header filters"  v-if="!hideFilters">
      <a href="#after-filters" class="skip-link">{{ strings.skip_filters }}</a>

      <div class="filters__wrapper">
        <button
          @click="resetFilters"
          :aria-disabled="!filtersActive && !searchActive"
          :tabindex="!filtersActive && !searchActive ? -1 : 0"
          :aria-hidden="!filtersActive && !searchActive"
          v-if="dropdowns || (filters.length > 1)"
          class="link-cta filters__item filters__item--reset">
          {{ strings.view_all }}
        </button>

        <SelectNav
          v-for="filter in mappedFilters"
          v-model="currentFilters[filter.name]"
          v-if="dropdowns || filters.length > 1"
          :key="filter.name"
          v-bind="filter"
          :id="`${filter.name}-filter`"
          :dropdownIcon="dropdownIcon"
          :multiselect="multiselect"
          :strings="strings"
        />

        <LinkNav
          v-for="filter in mappedFilters"
          v-model="currentFilters[filter.name]"
          v-else
          :key="filter.name"
          v-bind="filter"
          :id="`${filter.name}-filter`"
          :dropdownIcon="dropdownIcon"
          :strings="strings"
        />
      </div>

      <SearchForm
        class="filters__item filters__item--search"
        :label="strings.search_label"
        :submitLabel="strings.submit_search_label"
        :clearLabel="strings.clear_search_label"
        id="resources-search"
        v-model="searchInput"
        @submit="currentSearch = searchInput"
        @reset="currentSearch = ''"
      />
    </div>

    <a id="after-filters"></a>

    <ul class="thumbnail-links-wrapper__items" v-if="filteredResources.length > 0">
      <ThumbnailLink
        v-for="resource, index in visibleResources"
        :key="index + '-' + componentKey"
        v-if="resource.name"
        v-bind="resource"
        ref="resources"
        :styles="styles.resource"
        :aria-setsize="filteredResources.length"
        :aria-posinset="index + 1"
      />
      <CTA v-else-if="addCTA"
        :key="index + '-' + componentKey"
        v-bind="resource"
        :styles="styles.resource"
        :aria-setsize="filteredResources.length"
        :aria-posinset="index + 1"
      />
    </ul>

    <div v-else
      class="thumbnail-links-wrapper__error" v-html="strings.no_results_message"></div>

    <div
      v-if="totalPages > currentPage"
      class="thumbnail-links-wrapper__footer"
    >
      <button :class="buttonStyle" @click="loadMore">{{ strings.load_more }}</button>
    </div>
  </div>
</template>

<script>
export default {
  components: {
    ThumbnailLink: window.ThumbnailLink.default,
    CTA: window.CTA.default,
    SelectNav: window.SelectNav.default,
    LinkNav: window.LinkNav.default,
    SearchForm: window.SearchForm.default
  },
  mixins: [
    window.resourceListingMixins
  ],
  data() {
    return {
      currentPage: 1,
      currentFilters: {},
      currentSearch: '',
      searchInput: '',
      componentKey: 0
    }
  },
  watch: {
    // Make sure currentPage never exceeds the number of pages and is never less than 1.
    currentPage(newPage) {
      if (newPage > this.totalPages && this.totalPages > 0) this.currentPage = this.totalPages;
      else if (newPage < 1) this.currentPage = 1;
    },
    totalPages(newPages) {
      if (this.currentPage > newPages) this.currentPage = newPages;
    },
    // Update URL params whenever the active filters and search change
    currentFilters: {
      handler(newFilters) {
        const { insertUrlParam } = window.themeUtility;
        Object.entries(newFilters).forEach(([key, value]) => {
          if (!value) {
            insertUrlParam(key, false);
          } else if (value instanceof Array) {
            insertUrlParam(key, value.map(item => item.name).join(','));
          } else {
            insertUrlParam(key, value.name);
          }
        });

        this.componentKey += 1;
      },
      deep: true
    },
    currentSearch(newSearch) {
      window.themeUtility.insertUrlParam('search', newSearch.toString().trim());
      if (this.searchInput !== newSearch) this.searchInput = newSearch;
    }
  },
  computed: {
    // Generates the default state for the filter, where all the items are just null
    defaultFilters() {
      const filters = {};
      this.filters.forEach(({ name, options }) => {
        filters[name] = null;
      });
      return filters;
    },
    // Takes the filters and removes all the options that don't appear in the actual listing
    mappedFilters() {
      return this.filters.map(filter => {
        return {
          ...filter,
          options: filter.options.filter(option => {
            return this.resources.find(resource => this.handleFilterOption(resource, option, filter));
          })
        };
      });
    },
    // Tells us if the any of the filters or the search are currently active
    filtersActive() {
      return Object.values(this.currentFilters).filter(value => value !== null).length > 0;
    },
    searchActive() {
      return this.currentSearch.toString().trim();
    },
    // Takes the full list of resources and filters it down according to the user's selected filters
    filteredResources() {
      if (!this.filtersActive && !this.searchActive) return this.resources;

      let filtered = this.resources;
      if (this.filtersActive) {
        filtered = filtered.filter(resource => {
          let match = true;
          this.filters.forEach(filter => {
            const filterValue = this.currentFilters[filter.name];

            if (!filterValue || !match) return;
            if (!resource[filter.name]) {
              match = false;
              return;
            }
            let filterMatch = false;

            if(this.currentFilters[filter.name].length) {
              filterValue.forEach(option => {
                if (filterMatch) return;
                filterMatch = this.handleFilterOption(resource, option, filter);
              });
            } else {
              if (filterMatch) return;
              filterMatch = this.handleFilterOption(resource, filterValue, filter);
            }

            match = filterMatch;
          });
          return match;
        });
      }

      if (this.searchActive) {
        const options = {
          includeScore: false,
          shouldSort: false,
          ignoreLocation: true,
          threshold: 0.2,
          keys: [
            'name',
            ...this.filters.map(filter => `${filter.name}.name`),
            'additional_search_keywords'
          ]
        }
        const fuse = new Fuse(filtered, options);
        filtered = fuse.search(this.currentSearch.toString().trim()).map(item => item.item);
      }

      return filtered;
    },
    // Sorts the resources by publish date
    sortedResources() {
      return this.filteredResources.sort((a, b) => {
        return b.publish_date - a.publish_date;
      });
    },
    // Gets the total number of pages for the filtered resources
    totalPages() {
      return Math.ceil(this.filteredResources.length / this.perPage);
    },
    // Gets the total number of resources that should currently be shown
    resourcesToShow() {
      return this.perPage * this.currentPage;
    },
    // Takes the sorted resources, strips out some things they don't need to display
    // and cuts them down to the size specified by resourcesToShow
    visibleResources() {
      return this.filteredResources.slice(0, this.resourcesToShow).map(resource => {
        if (resource.name) {
          return {
            image: resource.image,
            url: resource.url,
            name: resource.name,
            tags: this.resourceTags(resource)
          }
        } else {
          return resource
        }
      });
    },
    mainHeading() {
      const activeFilters = Object.entries(this.currentFilters).filter(([key, value]) => !!value).map(([key, value]) => key);

      if (activeFilters.length > 0) {
        return activeFilters.map(key => this.currentFilters[key].name || this.currentFilters[key][0].name).join(', ');
      } else {
        return this.strings.view_all;
      }
    },
    buttonStyle() {
      return 'button button--' + this.styles.listing.button_color;
    }
  },
  methods: {
    // Increments the page count, which triggers the next page displaying
    loadMore() {
      this.currentPage++;
      // Focus the first new item
      Vue.nextTick(() => {
        const nextResourceIndex = this.resourcesToShow - this.perPage;
        const focusable = window.themeUtility.getFocusable(this.$refs.resources[nextResourceIndex].$el);
        focusable[0]?.focus();
      });
    },
    // Check if the provided resource matches a specific option in a filter
    handleFilterOption(resource, option, filter) {
      const resourceValue = resource[filter.name];
      if (!resourceValue) return false;
      if (filter.type === 'MULTISELECT') {
        return !!resourceValue.find(resourceItem => {
          return resourceItem.name === option.name;
        });
      } else {
        return resourceValue.name === option.name;
      }
    },
    // Generate the tags to display for a resource
    resourceTags(resource) {
      const tags = [];
      this.filters.filter(filter => filter.display_in_thumbnail).forEach(filter => {
        const value = resource[filter.name];
        if (!value) return;
        if (filter.type === 'MULTISELECT') {
          value.forEach(item => tags.push(item.name));
        } else {
          tags.push(value.name);
        }
      });
      return tags;
    },
    // Clear the currently-selected filters and search
    resetFilters() {
      this.currentFilters = { ...this.defaultFilters };
      this.currentSearch = '';
    }
  },
  mounted() {
    // Get the initial filters from the query string
    const initialFilters = { ...this.defaultFilters };
    this.filters.forEach(filter => {
      const queryFilter = window.themeUtility.getUrlParam(filter.name);
      if (queryFilter) {
        const filterValue = queryFilter.split(',').map(item => {
          return filter.options.find(option => option.name === item);
        }).filter(item => !!item);
        if (filterValue.length > 0) initialFilters[filter.name] = filterValue;
      }
    });
    this.currentFilters = initialFilters;
    this.currentSearch = window.themeUtility.getUrlParam('search', '').toString().trim();

    if (this.addCTA) {
      this.resources.splice(this.cta.location, 0, this.cta);
    }
  }
}
</script>
