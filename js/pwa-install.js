// Keep installation independent of the combat and multiplayer code.
(() => {
  let installPrompt = null;
  const button = document.getElementById("waft-install");
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  function showButton(show) {
    if (!button) return;
    button.hidden = !show;
    button.style.display = show ? "inline-block" : "none";
  }
  window.addEventListener("beforeinstallprompt", event => {
    if (!button || isStandalone()) return;
    event.preventDefault();
    installPrompt = event;
    showButton(true);
  });
  button?.addEventListener("click", async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    showButton(false);
    try { await prompt.prompt(); await prompt.userChoice; }
    catch (error) { console.warn("WAFT install prompt:", error); }
  });
  window.addEventListener("appinstalled", () => { installPrompt = null; showButton(false); });
  if ("serviceWorker" in navigator) {
    const register = () => navigator.serviceWorker.register("/service-worker.js").catch(error => console.warn("WAFT service worker:", error));
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }
})();
