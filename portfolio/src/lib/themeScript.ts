/**
 * Runs inline in <head> before first paint, so there is never a flash of the wrong theme.
 * Order: the visitor's saved choice, then their device setting, then light.
 * To make light the default for everyone, change the matchMedia check to false.
 */
export const THEME_KEY = "theme";

export const themeInitScript = `(function(){try{var d=document.documentElement,t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"#000000":"#ffffff")}catch(e){}})();`;
