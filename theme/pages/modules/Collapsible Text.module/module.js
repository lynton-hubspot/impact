/**
 * This JavaScript was automatically generated from a source file.
 * Editing this file directly isn't recommended; if you want to modify the functionality of this module,
 * make a clone, contact the original developer for support, or make an external js file and attach it to the
 * page or module.
 */

!function(n,e){"function"==typeof define&&define.amd?define([],e):"undefined"!=typeof exports?e():(e(),n.moduleSrc={})}("undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:this,function(){"use strict";var o;o=window.Accordion.default,document.querySelectorAll(".faq-section").forEach(function(n){var n=n.querySelectorAll(".faq-question"),t=[];n.forEach(function(n){var e=new o(n,function(){e.el.open&&t.filter(function(n){return n!==e&&n.el.open}).forEach(function(n){return n.startAnimation()})});n.addEventListener("accordion.start-open",function(){e.el.open&&t.filter(function(n){return n!==e&&n.el.open}).forEach(function(n){return n.startAnimation()})}),t.push(e)})})});