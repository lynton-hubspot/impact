/**
 * This JavaScript was automatically generated from a source file.
 * Editing this file directly isn't recommended; if you want to modify the functionality of this module,
 * make a clone, contact the original developer for support, or make an external js file and attach it to the
 * page or module.
 */

!function(e,t){"function"==typeof define&&define.amd?define([],t):"undefined"!=typeof exports?t():(t(),e.moduleSrc={})}("undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:this,function(){"use strict";window.themeUtility.multiEventListener([{element:window,events:["load","resize"]}],function(){var e=document.querySelector(".social-share--sticky"),t=document.querySelector("#hs_cos_wrapper_sharing"),i=document.querySelector(".site-header--sticky"),n=0,i=(n=i?i.clientHeight:n)+15+"px";e&&(e.style.top=i,(n=e.closest(".dnd-row"))&&(n.style.position="sticky",n.style.top=i)),t&&(t.style.top=i)})});