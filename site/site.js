(function () {
  var bar = document.querySelector(".sticky-cta");
  var hero = document.querySelector(".hero-badge");
  var end = document.querySelector(".end-badge");
  if (!bar || !hero || !end || !("IntersectionObserver" in window)) {
    return;
  }

  var heroOn = true;
  var endOn = false;

  function paint() {
    bar.hidden = heroOn || endOn;
  }

  var watcher = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.target === hero) {
          heroOn = entry.isIntersecting;
        }
        if (entry.target === end) {
          endOn = entry.isIntersecting;
        }
      });
      paint();
    },
    { threshold: 0.35 }
  );

  watcher.observe(hero);
  watcher.observe(end);
  paint();
})();
