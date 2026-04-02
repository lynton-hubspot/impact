export default class {
  /**
   * Open a simple accessible modal dialog window when some element is clicked.
   * @param {Element} trigger The DOM element that should trigger the Dialog. It should have an aria-controls attribute pointing to another element which wraps an element with role="dialog".
   */
  constructor(trigger, closeSelector = '.dialog__close') {
    // The element which triggers the modal. Should usually be a <button> with an aria-controls attribute.
    this.trigger = trigger;

    // Find actual modal. It should have a wrapper targetted with aria-controls, and that wrapper should contain an element with role="dialog"
    this.wrapper = document.getElementById(trigger.getAttribute('aria-controls'));
    this.dialog = this.wrapper.querySelector('[role="dialog"]');

    // You can also include a close button.
    this.closeButton = this.dialog.querySelector(closeSelector);

    // Set these up to handle focus management
    this.lastFocus = null;
    this.clearTrap = null;

    // Set up the event listeners
    this.trigger.addEventListener('click', (event) => {
      event.preventDefault();
      this.open();
    });

    this.dialog.addEventListener('click', (event) => {
      event.stopPropagation();
    });

    this.wrapper.addEventListener('click', (event) => {
      this.close();
    });

    if (this.closeButton) {
      this.closeButton.addEventListener('click', (event) => {
        event.preventDefault();
        this.close();
      });
    };

    this.handleEsc = (event) => {
      if (event.code === 'Escape') {
        event.preventDefault();
        this.close();
      }
    };
  }

  open() {
    document.documentElement.classList.add('dialog-active');
    this.wrapper.classList.add('active');
    this.lastFocus = document.activeElement;
    this.clearTrap = window.themeUtility.trapFocus(this.dialog, this.dialog);
    document.addEventListener('keydown', this.handleEsc);

    const event = new Event('dialog.open');
    this.trigger.dispatchEvent(event);
  }

  close() {
    document.documentElement.classList.remove('dialog-active');
    this.wrapper.classList.remove('active');
    if (this.lastFocus) this.lastFocus.focus();
    else this.trigger.focus();
    document.removeEventListener('keydown', this.handleEsc);
    if (this.clearTrap) this.clearTrap();

    const event = new Event('dialog.close');
    this.trigger.dispatchEvent(event);
  }
}
