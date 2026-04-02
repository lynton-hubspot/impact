export default class {
  constructor(el, hover = true) {
    this.el = el;
    this.tooltip = el.querySelector('[role="tooltip"]');
    this.toggle = el.querySelector(`[aria-controls="${this.tooltip.id}"]`);
    this.wrapper = el.closest('.tooltips-wrapper');
    this.state = false;
    this.lastFocus = null;
    window.allTooltips = window.allTooltips || [];
    window.allTooltips.push(this);

    this.toggle.addEventListener('click', () => this.setState());
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') this.setState(false);
    });
    this.el.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!this.el.contains(document.activeElement)) {
          this.setState(false, false);
        }
      });
    });
    window.addEventListener('resize', window.themeUtility.debounce(50, false, () => {
      this.setPosition();
    }));
    window.addEventListener('click', (event) => {
      if (!this.el.contains(event.target)) this.setState(false, false);
    });
    this.el.addEventListener('mouseenter', () => {
      this.setPosition(true);
      window.allTooltips.forEach(tooltip => {
        if (tooltip !== this) tooltip.setState(false, false);
      });
    });
  }

  setState(newState = null, handleFocus = true) {
    if (newState === null) newState = !this.state;
    if (newState === this.state) return;
    this.state = newState;
    this.tooltip.setAttribute('aria-hidden', !this.state);
    this.toggle.setAttribute('aria-expanded', this.state);
    requestAnimationFrame(() => this.setPosition(true));
    if (this.state) {
      this.lastFocus = document.activeElement;
      if (handleFocus) requestAnimationFrame(() => this.tooltip.focus());
    } else {
      if (handleFocus) {
        if (this.lastFocus) {
          this.lastFocus.focus();
        } else {
          this.toggle.focus();
        }
      }

      this.lastFocus = null;
    }
  }

  setPosition(force = false) {
    if ((force || this.state) && this.wrapper) {
      this.tooltip.style.setProperty('top', `${this.toggle.offsetTop + this.toggle.offsetHeight}px`);
      this.tooltip.style.setProperty('left', `${this.toggle.offsetLeft + (this.toggle.offsetWidth / 2)}px`);
    }
  }
}
