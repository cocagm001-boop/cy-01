function LOG(a) {}
function updateTextToWidth(a, b, e) {
  void 0 === e && (e = a.fontSize);
  a.setFontSize(e);
  a.width > b && ((e *= b / a.width), a.setFontSize(Math.floor(e)));
}
function getUrlParameterByName(a, b) {
  b = b || window.location.href;
  a = a.replace(/[\[\]]/g, "\\$&");
  return (a = new RegExp("[?&]" + a + "(=([^&#]*)|&|#|$)").exec(b))
    ? a[2]
      ? decodeURIComponent(a[2].replace(/\+/g, " "))
      : ""
    : null;
}
function showDiv(a, b) {
  null == b && (b = !1);
  if (!game.device.desktop || b)
    document.getElementById(a).style.display = "block";
}
function hideDiv(a, b) {
  null == b && (b = !1);
  if (!game.device.desktop || b)
    document.getElementById(a).style.display = "none";
}
function reloadPage() {
  window.location.reload(!0);
}

src.register("shared.domHelpers", {
  LOG,
  updateTextToWidth,
  getUrlParameterByName,
  showDiv,
  hideDiv,
  reloadPage,
});
