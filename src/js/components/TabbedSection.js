export default class {
  constructor (el, direction = 'vertical') {
    // Store the wrapper element
    this.el = el;
    this.direction = direction;
    // Store the navigation element
    this.navigationItems = el.querySelectorAll('[role="tab"]');
    this.activeNav = null;
    this.lastFocusedNav = null;
    // Store the tab body elements
    this.bodies = el.querySelectorAll('[role="tabpanel"]');
    this.activeBody = null;

    this.el.addEventListener('keydown', event => {
      if (event.defaultPrevented || !Array.from(this.navigationItems).includes(document.activeElement)) return;
      const currentIndex = Array.from(this.bodies).indexOf(this.activeBody);

      let newActive = null;
      const nextButton = this.direction === 'vertical' ? 'ArrowDown' : 'ArrowRight';
      const prevButton = this.direction === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
      switch (event.code) {
        case nextButton:
          if (this.activeBody === this.bodies[this.bodies.length - 1]) {
            newActive = this.bodies[0];
          } else {
            newActive = this.bodies[currentIndex + 1];
          }
          break;
        case prevButton:
          if (this.activeBody === this.bodies[0]) {
            newActive = this.bodies[this.bodies.length - 1];
          } else {
            newActive = this.bodies[currentIndex - 1];
          }
          break;
        case 'Home':
          newActive = this.bodies[0];
          break;
        case 'End':
          newActive = this.bodies[this.bodies.length - 1];
          break;
      }

      if (newActive) {
        event.preventDefault();
        this.makeActive(newActive);
        Array.from(this.navigationItems).find(navItem => {
          return navItem.offsetParent !== null && Array.from(this.activeNav).includes(navItem);
        }).focus();
      }
    });

    this.navigationItems.forEach((navItem) => {
      const body = this.getBody(navItem);
      navItem.addEventListener('click', event => {
        if (event.defaultPrevented) return;

        this.makeActive(body);
      });
    });

    this.makeActive(this.bodies[0], false);
  }

  makeActive(body, scroll = true) {
    const emitEvent = body !== this.activeBody;
    const navItems = this.getNav(body);

    this.activeBody = body;
    this.activeNav = navItems;

    this.bodies.forEach(tabBody => {
      const isActive = this.activeBody === tabBody;
      tabBody.classList.toggle('active', isActive);

      let position = (tabBody.getBoundingClientRect().top + window.scrollY) - document.querySelector('#site-header').offsetHeight;

      if (window.matchMedia("(max-width: 768px)").matches) {
        tabBody.scroll({
          top: position,
          behavior: 'smooth'
        });
      }

      this.getNav(tabBody).forEach(navItem => {
        navItem.classList.toggle('active', isActive);
        navItem.setAttribute('aria-selected', isActive);
        navItem.setAttribute('tabindex', isActive ? 0 : -1);
      });
    });

    if (scroll) {
      window.requestAnimationFrame(() => {
        const rect = this.activeBody.getBoundingClientRect();
        const inView = rect.top >= 80;
        if (!inView) this.activeBody.scrollIntoView();
      });
    }

    if (!emitEvent) return;
    const event = new CustomEvent('tabbed-section.change', {
      detail: {
        body,
        navItems
      }
    });

    this.el.dispatchEvent(event);
  }

  bodyAndNavMatch(body, navItem) {
    return body.id === navItem.getAttribute('aria-controls');
  }

  getNav(body) {
    return Array.from(this.navigationItems).filter(navItem => this.bodyAndNavMatch(body, navItem));
  }

  getBody(navItem) {
    return Array.from(this.bodies).find(body => this.bodyAndNavMatch(body, navItem));
  }
}
