// HEADER
const header = document.querySelector('.site-header');

function headerScroll() {
  const isScrolled = window.scrollY > 40;
  header.classList.toggle('site-header--scrolled', isScrolled);
  header.classList.toggle('site-header--not-scrolled', !isScrolled);
}

headerScroll();
document.addEventListener('scroll', window.themeUtility.throttle(10, headerScroll));
document.addEventListener('resize', window.themeUtility.debounce(50, headerScroll));

// NAVIGATION
const toggle = header.querySelector('.site-header__toggle--menu');
const nav = header.querySelector('.site-header__navigation');
const menuBreak = 990;
const isMobile = () => window.innerWidth < menuBreak;

if (nav) {
  let clearMobileMenuTrap = () => {};
  toggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('mobile-menu-active');
    clearMobileMenuTrap = window.themeUtility.trapFocus('.site-header nav');
  });

  window.addEventListener('resize', window.themeUtility.debounce(50, function () {
    if (!isMobile()) {
      document.documentElement.classList.remove('mobile-menu-active');
      clearMobileMenuTrap();
    }
  }));

  document.addEventListener('keyup', (event) => {
    if (event.key === 'Escape') {
      document.documentElement.classList.remove('mobile-menu-active');
      clearMobileMenuTrap();
    }
  });

  // Use on click to open menus instead of focus so keyboard users don't have to tab through all of the submenu to get to the next main nav item
  const itemsWithChildren = header.querySelectorAll('.hs-item-has-children');
  const toggleDropdown = (menuItem, open = 'toggle') => {
    const isOpen = open === 'toggle' ? !menuItem.classList.contains('open') : open;
    menuItem.classList.toggle('open', isOpen);
    menuItem.querySelector('.hs-menu-child-toggle').setAttribute('aria-expanded', isOpen);
  };
  itemsWithChildren.forEach((menuItem) => {
    menuItem.querySelector('.hs-menu-child-toggle').addEventListener('click', () => toggleDropdown(menuItem));
  });
  const handleClickOutside = event => {
    if (isMobile()) return;
    itemsWithChildren.forEach(menuItem => {
      if ((event.type === 'keyup' && menuItem.contains(document.activeElement) && event.key === 'Escape') || (!menuItem.contains(event.target))) {
        toggleDropdown(menuItem, false);
      }
    });
  };

  document.addEventListener('click', handleClickOutside);
  document.addEventListener('focusin', handleClickOutside);
  document.addEventListener('keyup', handleClickOutside);
}

const headerSearch = header.querySelector('.site-header__toggle--search');

if (headerSearch) {
  // SEARCH
  const searchResults = new Vue({
    el: '#search-results',
    components: {
      SearchResults: window.SearchResults.default
    },
    template: `
      <SearchResults
        v-if="searchActive"
        v-model="searchQuery"
        @close="searchActive = false"
      />
    `,
    data: {
      searchActive: false,
      searchQuery: ''
    }
  });

  headerSearch.addEventListener('click', () => {
    searchResults.searchActive = true;
  });

  document.addEventListener('keyup', (event) => {
    if (event.key === 'Escape') {
      searchResults.searchActive = false;
    }
  });

  const searchForm = header.querySelector('.site-header__search');
  searchForm.addEventListener('submit', (event) => {
    const input = header.querySelector('.search-form__input');
    event.preventDefault();

    if (!input.value) {
      input.focus();
    } else {
      searchResults.searchActive = true;
      searchResults.searchQuery = input.value;
    }
  });
}

// Language Switcher
const langSwitch = document.querySelector('.globe_class');

if (langSwitch) {
  const langSwitchList = langSwitch.querySelector('.lang_list_class');

  // make focusable
  langSwitch.setAttribute('tabindex','0');

  // make openable through pressing enter
  langSwitch.addEventListener("keyup", (e) => {
    if (e.keyCode === 13) {
      langSwitch.click();
    }
  });

  langSwitch.addEventListener("click", () => {
    langSwitchList.classList.toggle('open');
  });

  // close langSwitch if click anywhere other than langSwitch
  document.addEventListener("click", (e) => {
    if (langSwitch !== e.target) {
      langSwitchList.classList.remove('open');
    }
  });
}

// Find header height and update padding
const bodyPadding = () => {
  const header = document.getElementById('site-header');

  if(header && header.classList.contains('site-header--sticky')) {
    let headerHeight = header.offsetHeight;
    document.body.style.paddingTop = headerHeight + "px";
  }
};

window.themeUtility.multiEventListener([{'element': window, 'events': ['load', 'resize']}], bodyPadding)

