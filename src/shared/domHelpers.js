const LOG = (a) => {};
const updateTextToWidth = (a, b, e) => {
  void 0 === e && (e = a.fontSize);
  a.setFontSize(e);
  a.width > b && ((e *= b / a.width), a.setFontSize(Math.floor(e)));
};
const getUrlParameterByName = (a, b = window.location.href) => {
  a = a.replace(/[\[\]]/g, "\\$&");
  return (a = new RegExp("[?&]" + a + "(=([^&#]*)|&|#|$)").exec(b))
    ? a[2]
      ? decodeURIComponent(a[2].replace(/\+/g, " "))
      : ""
    : null;
};
const showDiv = (a, b = !1) => {
  if (!game.device.desktop || b)
    document.getElementById(a).style.display = "block";
};
const hideDiv = (a, b = !1) => {
  if (!game.device.desktop || b)
    document.getElementById(a).style.display = "none";
};
const reloadPage = () => {
  window.location.reload(!0);
};

src.register("shared.domHelpers", {
  LOG,
  updateTextToWidth,
  getUrlParameterByName,
  showDiv,
  hideDiv,
  reloadPage,
});
src.expose({ LOG, updateTextToWidth, getUrlParameterByName, showDiv, hideDiv, reloadPage });

export { LOG, updateTextToWidth, getUrlParameterByName, showDiv, hideDiv, reloadPage };
