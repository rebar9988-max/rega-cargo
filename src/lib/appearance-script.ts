/** Pearl White light is the default first visit; dark only when the user chooses it (rl-theme-v2). Static, non-personal appearance preference. Keep the exact CSP hash in sync (tested). */
export const APPEARANCE_SCRIPT =
  '(function(){var t;try{t=localStorage.getItem("rl-theme-v2");if(localStorage.getItem("rl-announcement-v1")==="closed")document.documentElement.dataset.announcement="closed"}catch(e){}document.documentElement.dataset.theme=t==="dark"?"dark":"light"})()';
export const APPEARANCE_CSP = "'sha256-iIbU+zVIBM6n3j19IjWZ91Clzr7GQQkeKIj7gNl5WWY='";
