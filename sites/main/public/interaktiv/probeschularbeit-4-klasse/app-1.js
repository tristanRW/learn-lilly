// Probeschularbeit: open or close every solution at once, and print the sheet (the print styles
// hide the solutions, the bar and the footer).
document.querySelectorAll('[data-solutions]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('data-solutions') === 'open';
    document.querySelectorAll('details.solution').forEach(function (d) { d.open = open; });
  });
});
document.querySelectorAll('[data-print]').forEach(function (btn) {
  btn.addEventListener('click', function () { window.print(); });
});
