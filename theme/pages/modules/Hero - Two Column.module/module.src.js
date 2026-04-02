document.addEventListener( 'DOMContentLoaded', function () {
  var sliders = Array.from(document.querySelectorAll(".logos__slider.splide"));

  sliders.forEach(function(item, key) {
    var sliderIdName = 'slider-logos' + key;
    var perSlide = item.getAttribute('data-show');

    item.id = sliderIdName;

    var sliderId = '#' + sliderIdName;

    new Splide(sliderId).mount();
  });
});

window.themeUtility.insetLabels();