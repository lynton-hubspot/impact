const Accordion = window.Accordion.default;

document.querySelectorAll('.faq-section').forEach(section => {
  const questions = section.querySelectorAll('.faq-question');
  const accordions = [];
  questions.forEach(question => {
    const accordion = new Accordion(question, () => {
      if (!accordion.el.open) return;
      accordions.filter(otherAccordion => otherAccordion !== accordion && otherAccordion.el.open).forEach(otherAccordion => otherAccordion.startAnimation());
    });
    question.addEventListener('accordion.start-open', () => {
      if (!accordion.el.open) return;
      accordions.filter(otherAccordion => otherAccordion !== accordion && otherAccordion.el.open).forEach(otherAccordion => otherAccordion.startAnimation());
    });
    accordions.push(accordion);
  });
});
