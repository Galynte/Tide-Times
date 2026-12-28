// The watch's JavaScript runtime predates Object.hasOwn, which the bundled
// tide engine calls while its module loads. Import this module first.
if (typeof Object.hasOwn !== "function") {
  Object.hasOwn = function (target, key) {
    return Object.prototype.hasOwnProperty.call(Object(target), key);
  };
}
