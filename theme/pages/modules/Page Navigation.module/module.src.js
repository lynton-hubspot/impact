const pageNav = document.querySelector('.page-nav');
const wrapper = pageNav.closest('.dnd-section');

if (pageNav) {
  let position = '';

  const handleScroll = () => {
    if (position === 'sticky') {
      const rect = pageNav.getBoundingClientRect();
      wrapper.classList.add('page-nav--stuck', rect.top === 80);
    } else {
      wrapper.classList.remove('page-nav--stuck');
    }
  };

  const setHeight = () => {
    const style = window.getComputedStyle(pageNav);
    position = style.position;
    document.documentElement.style.setProperty('--page-nav-height', `${pageNav.offsetHeight}px`);
    handleScroll();
  };

  setHeight();
  document.addEventListener('DOMContentLoaded', setHeight);
  window.addEventListener('load', setHeight);
  window.addEventListener('resize', window.themeUtility.debounce(50, false, setHeight));

  window.addEventListener('scroll', window.themeUtility.throttle(250, false, handleScroll), {
    passive: true
  });
}
