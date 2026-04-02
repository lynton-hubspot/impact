/**
 * This JavaScript was automatically generated from a source file.
 * Editing this file directly isn't recommended; if you want to modify the functionality of this module,
 * make a clone, contact the original developer for support, or make an external js file and attach it to the
 * page or module.
 */

!function(e,t){"function"==typeof define&&define.amd?define([],t):"undefined"!=typeof exports?t():(t(),e.moduleSrc={})}("undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:this,function(){"use strict";var t,n,e,i,o;i=document.querySelector(".page-nav"),o=i.closest(".dnd-section"),i&&(t="",n=function(){var e;"sticky"===t?(e=i.getBoundingClientRect(),o.classList.add("page-nav--stuck",80===e.top)):o.classList.remove("page-nav--stuck")},(e=function(){var e=window.getComputedStyle(i);t=e.position,document.documentElement.style.setProperty("--page-nav-height","".concat(i.offsetHeight,"px")),n()})(),document.addEventListener("DOMContentLoaded",e),window.addEventListener("load",e),window.addEventListener("resize",window.themeUtility.debounce(50,!1,e)),window.addEventListener("scroll",window.themeUtility.throttle(250,!1,n),{passive:!0}))});