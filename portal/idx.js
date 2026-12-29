(function(){
  var stu = location.pathname.indexOf('student') > -1;
  var cands = stu
    ? ['../portal/portal-index-st-19.json','../portal/portal-index-st-17.json']
    : ['../portal/portal-index-38.json','../portal/portal-index-36.json'];
  var pick = cands[cands.length-1];
  for (var i=0;i<cands.length;i++){
    try{
      var x = new XMLHttpRequest();
      x.open('HEAD', cands[i], false);
      x.send(null);
      if (x.status >= 200 && x.status < 400){ pick = cands[i]; break; }
    }catch(e){}
  }
  window.PORTAL_IDX = pick;
  var s = document.createElement('script');
  s.src = '/portal/thumbs2.js'; s.defer = true;
  (document.body || document.documentElement).appendChild(s);
})();
