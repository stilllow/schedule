/* Защита от встраивания сайта в чужую страницу (clickjacking).
   GitHub Pages не даёт задать заголовок frame-ancestors, поэтому проверка здесь. */
(function(){try{if(window.top&&window.top!==window.self){document.documentElement.style.display='none';try{window.top.location=window.self.location}catch(e){}}}catch(e){try{document.documentElement.style.display='none'}catch(_){}}})();
