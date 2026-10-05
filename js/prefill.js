/* Birthday page: when the visitor started on the homepage ("when are we celebrating?"), the date and the group size
   they chose are already filled in. */
(function(){
  var q = new URLSearchParams(location.search), d = q.get('date'), k = q.get('kids');
  var date = document.getElementById('bd-date'), kids = document.getElementById('bd-kids');
  if (d && date && /^\d{4}-\d{2}-\d{2}$/.test(d)) date.value = d;
  if (k && kids) Array.prototype.forEach.call(kids.options, function(o){ if (o.textContent === k) kids.value = o.value; });
  if ((d || k) && date) date.dispatchEvent(new Event('input', { bubbles: true }));
})();
