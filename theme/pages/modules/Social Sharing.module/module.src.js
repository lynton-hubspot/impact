function setPosition() {
  const container = document.querySelector('.social-share--sticky');
  const extra_container = document.querySelector('#hs_cos_wrapper_sharing');
  const stickyHeader = document.querySelector('.site-header--sticky');
  let headerHeight = 0;

  if (stickyHeader) {
    headerHeight = stickyHeader.clientHeight;
  }

  const top = headerHeight + 15 + "px";

  if (container) {
    container.style.top = top;

    const row = container.closest('.dnd-row');

    if (row) {
      row.style.position = "sticky";
      row.style.top = top;
    }
  }

  if (extra_container) {
    extra_container.style.top = top;
  }
}

window.themeUtility.multiEventListener([{'element': window, 'events': ['load','resize']}], setPosition)