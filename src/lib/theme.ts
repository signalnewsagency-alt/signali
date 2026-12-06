/** გვერდის აწყობამდე ირთვება, რომ ღამის რეჟიმში თეთრი ეკრანი არ „აციმციმდეს“ */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`
