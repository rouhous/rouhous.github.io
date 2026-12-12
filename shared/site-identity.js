/* One place for the teacher's name and photo. Replace the portrait by putting a
   new file at the path below; nothing else needs editing. */
(function () {
  var ID = window.SITE_ID = {
    given: 'حسام لطفي',
    surname: 'الرواتبي',
    photo: 'assets/houssem-rouatbi.jpg',
    get cardName() { return 'الأستاذ ' + this.given + ' ' + this.surname; },
    get rights() { return 'جميع الحقوق محفوظة — الأستاذ حسام ' + this.surname; }
  };
  function paint() {
    var nm = document.getElementById('about-name');
    if (nm) nm.textContent = ID.cardName;
    var img = document.querySelector('.idphoto img');
    if (img && ID.photo && img.getAttribute('src') !== ID.photo) {
      img.setAttribute('src', ID.photo);
      img.setAttribute('alt', ID.cardName);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
  else paint();
})();
