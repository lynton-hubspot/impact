<template>
  <div :class="{
    'search-results': true
  }"
  :data-loading="loading"
  role="dialog"
  aria-modal="true">
    <SearchForm
      v-model="inputTerm"
      class="search-results__form"
      id="search-results-form"
      label="Search"
      @submit="handleSearch"
    >
      <button class="search-form__close" @click="closeForm" type="button">
        <span class="screen-reader-text">Close Search</span>
      </button>
    </SearchForm>

    <div class="search-results__inner">
      <div class="container">
        <p v-if="!value" class="search-results__message">Enter a query in the search input above.</p>
        <p class="search-results__message" ref="resultCount" tabindex="-1" v-else>
          Your search:
          <span class="search-results__current-term">"{{ value }}"</span>
          <span class="screen-reader-text">({{ total }} result{{ total === 1 ? '' : 's' }} found, displaying {{ results.length }})</span>
        </p>
        <ul class="search-results__list" v-if="results.length > 0">
          <li v-for="result in results" class="search-result" :key="result.id" ref="results">
            <div class="search-result__body">
              <p class="search-result__tags eyebrow" v-if="typeof result.tags !== 'undefined' && result.tags.length > 0">
                {{ result.tags.join(', ') }}
              </p>
              <h4 class="search-result__title"><a :href="result.url" v-html="result.title"></a></h4>
              <p v-html="result.description" class="search-result__description"></p>
              <a :href="result.url" class="search-result__link link">
                {{ result.url }}
              </a>
            </div>
          </li>
        </ul>
        <p v-else-if="!loading && value" class="search-results__message search-results__message--error">
          No results found for your query.
        </p>

        <nav class="search-results__pagination pagination" v-if="hasMore">
          <button class="pagination__link pagination__link--next button button--primary"
                  :aria-disabled="loading"
                  @click="setPage(page + 1)">
            Load More
          </button>
        </nav>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SearchResults',
  components: {
    SearchForm: window.SearchForm.default,
  },
  props: {
    value: {
      type: String
    }
  },
  data() {
    return {
      perPage: 10,
      inputTerm: this.value,
      query: {},
      loading: false,
      page: 1,
      results: [],
      previousFocus: null,
      clearTrap: null,
      total: 0
    }
  },
  watch: {
    value(newValue) {
      if (this.inputTerm !== newValue) this.inputTerm = newValue;
      this.getResults(newValue, 1);
    }
  },
  computed: {
    hasMore() {
      return this.total > this.results.length;
    },
    totalPages() {
      return Math.ceil(this.total / this.perPage);
    }
  },
  methods: {
    handleSearch() {
      this.getResults(this.inputTerm, 1);
    },
    topOfResults() {
      this.$el.scrollTop = 0;
    },
    getResults(term, page = 1) {
      if (!this.loading) {
        const queryToUse = { ...this.query };
        let url = '/_hcms/search?';
        queryToUse.term = term;
        queryToUse.limit = this.perPage;
        queryToUse.offset = this.perPage * (page - 1);
        Object.keys(queryToUse).forEach((query) => {
          url += query + '=' + queryToUse[query] + '&type=SITE_PAGE&type=BLOG_POST&type=LISTING_PAGE&';
        });
        url = url.substring(0, url.length - 1);
        this.loading = true;
        this.page = page;
        this.inputTerm = term;
        this.$emit('input', term);

        fetch(url)
          .then(response => response.json())
          .then(result => {
            this.total = result.total;
            const newResults = result.results ? result.results : [];
            const existingResultCount = page === 1 ? 0 : this.results.length;
            if (page === 1) {
              this.results = newResults;
            } else {
              this.results = [...this.results, ...newResults];
            }

            Vue.nextTick(() => {
              if (existingResultCount === 0) {
                this.$refs.resultCount.focus();
              } else {
                this.$refs.results[existingResultCount].querySelector('a').focus();
              }
            });
          })
          .finally(() => {
            this.loading = false;
          });
      }
    },
    setPage(page) {
      let newPage = page > 1 ? page : 1;
      newPage = page < this.totalPages ? page : this.totalPages;
      this.getResults(this.value, newPage);
    },
    closeForm() {
      this.$emit('close');
    }
  },
  mounted() {
    document.documentElement.classList.add('search-active');
    Vue.nextTick(() => {
      this.previousFocus = document.activeElement;
      this.clearTrap = window.themeUtility.trapFocus(this.$el, '#search-results-form');
    });
    if (this.value) {
      this.getResults(this.value, 1);
    }
  },
  destroyed() {
    document.documentElement.classList.remove('search-active');
    this.clearTrap();
    this.previousFocus?.focus();
  }
}
</script>
