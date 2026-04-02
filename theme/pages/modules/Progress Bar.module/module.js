window.onscroll = function() {myFunction()};

function myFunction() {
  var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  var scrolled = (winScroll / height) * 100;
  document.getElementById("page-progress").style.width = scrolled + "%";
}

function setPosition() {
  const container = document.querySelector('.progress-container');
  const headerHeight = document.querySelector('.site-header--sticky').clientHeight;

  if (headerHeight) {
    container.style.top = headerHeight + "px";
  } else {
    container.style.top = 0;
  }
}

window.themeUtility.multiEventListener([{'element': window, 'events': ['load','resize']}], setPosition)