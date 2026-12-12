/* 尚未接入的几册：先占位，显示在书架上。接入时把 ready 改成 true 并实现 route/stamp/pack/unpack/compare。 */
(function () {
  const soon = []; // 目前没有占位册
  soon.forEach((v) => PA.register(Object.assign({ ready: false }, v)));
})();
