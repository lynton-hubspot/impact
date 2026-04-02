/**
 * This JavaScript was automatically generated from a source file.
 * Editing this file directly isn't recommended; if you want to modify the functionality of this module,
 * make a clone, contact the original developer for support, or make an external js file and attach it to the
 * page or module.
 */

!function(e,t){"function"==typeof define&&define.amd?define([],t):"undefined"!=typeof exports?t():(t(),e.moduleSrc={})}("undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:this,function(){"use strict";document.addEventListener("DOMContentLoaded",function(){Array.from(document.querySelectorAll(".logos__slider.splide")).forEach(function(e,t){var t="slider-logos"+t,n=e.getAttribute("data-show"),e="#"+(e.id=t);new Splide(e,{type:"loop",perPage:n,pagination:!1,breakpoints:{640:{perPage:2}}}).mount()})}),window.themeUtility.insetLabels()});