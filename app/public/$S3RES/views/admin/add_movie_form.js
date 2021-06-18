function pug_attr(t,e,n,r){if(!1===e||null==e||!e&&("class"===t||"style"===t))return"";if(!0===e)return" "+(r?t:t+'="'+t+'"');var f=typeof e;return"object"!==f&&"function"!==f||"function"!=typeof e.toJSON||(e=e.toJSON()),"string"==typeof e||(e=JSON.stringify(e),n||-1===e.indexOf('"'))?(n&&(e=pug_escape(e))," "+t+'="'+e+'"'):" "+t+"='"+e.replace(/'/g,"&#39;")+"'"}
function pug_classes(s,r){return Array.isArray(s)?pug_classes_array(s,r):s&&"object"==typeof s?pug_classes_object(s):s||""}
function pug_classes_array(r,a){for(var s,e="",u="",c=Array.isArray(a),g=0;g<r.length;g++)(s=pug_classes(r[g]))&&(c&&a[g]&&(s=pug_escape(s)),e=e+u+s,u=" ");return e}
function pug_classes_object(r){var a="",n="";for(var o in r)o&&r[o]&&pug_has_own_property.call(r,o)&&(a=a+n+o,n=" ");return a}
function pug_escape(e){var a=""+e,t=pug_match_html.exec(a);if(!t)return e;var r,c,n,s="";for(r=t.index,c=0;r<a.length;r++){switch(a.charCodeAt(r)){case 34:n="&quot;";break;case 38:n="&amp;";break;case 60:n="&lt;";break;case 62:n="&gt;";break;default:continue}c!==r&&(s+=a.substring(c,r)),c=r+1,s+=n}return c!==r?s+a.substring(c,r):s}
var pug_has_own_property=Object.prototype.hasOwnProperty;
var pug_match_html=/["&<>]/;
function pug_rethrow(n,e,r,t){if(!(n instanceof Error))throw n;if(!("undefined"==typeof window&&e||t))throw n.message+=" on line "+r,n;try{t=t||require("fs").readFileSync(e,"utf8")}catch(e){pug_rethrow(n,null,r)}var i=3,a=t.split("\n"),o=Math.max(r-i,0),h=Math.min(a.length,r+i),i=a.slice(o,h).map(function(n,e){var t=e+o+1;return(t==r?"  > ":"    ")+t+"| "+n}).join("\n");throw n.path=e,n.message=(e||"Pug")+":"+r+"\n"+i+"\n\n"+n.message,n}function addMovieFormTemplate(locals) {var pug_html = "", pug_mixins = {}, pug_interp;var pug_debug_filename, pug_debug_line;try {var pug_debug_sources = {"views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug":"div(class='ui inverted segment')\r\n  form(display='none' name='pageForm')\r\n    input(type=\"hidden\" name='title' value=`${title}`)\r\n    input(type='hidden' name='page' value=`${page}`)\r\n  \u002F\u002F- tab for navigation\r\n  div(class='ui three column grid')\r\n    div(class='left aligned column')\r\n      button(class=`ui inverted ${(prevEnabled) ? 'green' : 'disabled'} button` name='previous') Previous\r\n    div(class='center aligned column')\r\n      p #{page} of #{maxPages}\r\n    div(class='right aligned column')\r\n      button(class=`ui inverted ${nextEnabled ? 'green' : 'disabled'} button` name='next') Next\r\ndiv(class='ui divider')"};
;var locals_for_with = (locals || {});(function (maxPages, nextEnabled, page, prevEnabled, title) {;pug_debug_line = 1;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"ui inverted segment\"\u003E";
;pug_debug_line = 2;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cform display=\"none\" name=\"pageForm\"\u003E";
;pug_debug_line = 3;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cinput" + (" type=\"hidden\" name=\"title\""+pug_attr("value", `${title}`, true, false)) + "\u002F\u003E";
;pug_debug_line = 4;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cinput" + (" type=\"hidden\" name=\"page\""+pug_attr("value", `${page}`, true, false)) + "\u002F\u003E\u003C\u002Fform\u003E";
;pug_debug_line = 6;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"ui three column grid\"\u003E";
;pug_debug_line = 7;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"left aligned column\"\u003E";
;pug_debug_line = 8;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cbutton" + (pug_attr("class", pug_classes([`ui inverted ${(prevEnabled) ? 'green' : 'disabled'} button`], [true]), false, false)+" name=\"previous\"") + "\u003E";
;pug_debug_line = 8;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "Previous\u003C\u002Fbutton\u003E\u003C\u002Fdiv\u003E";
;pug_debug_line = 9;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"center aligned column\"\u003E";
;pug_debug_line = 10;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cp\u003E";
;pug_debug_line = 10;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + (pug_escape(null == (pug_interp = page) ? "" : pug_interp));
;pug_debug_line = 10;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + " of ";
;pug_debug_line = 10;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + (pug_escape(null == (pug_interp = maxPages) ? "" : pug_interp)) + "\u003C\u002Fp\u003E\u003C\u002Fdiv\u003E";
;pug_debug_line = 11;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"right aligned column\"\u003E";
;pug_debug_line = 12;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cbutton" + (pug_attr("class", pug_classes([`ui inverted ${nextEnabled ? 'green' : 'disabled'} button`], [true]), false, false)+" name=\"next\"") + "\u003E";
;pug_debug_line = 12;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "Next\u003C\u002Fbutton\u003E\u003C\u002Fdiv\u003E\u003C\u002Fdiv\u003E\u003C\u002Fdiv\u003E";
;pug_debug_line = 13;pug_debug_filename = "views\u002Fclient\u002Fadmin\u002Fadd_movie_form.pug";
pug_html = pug_html + "\u003Cdiv class=\"ui divider\"\u003E\u003C\u002Fdiv\u003E";}.call(this,"maxPages" in locals_for_with?locals_for_with.maxPages:typeof maxPages!=="undefined"?maxPages:undefined,"nextEnabled" in locals_for_with?locals_for_with.nextEnabled:typeof nextEnabled!=="undefined"?nextEnabled:undefined,"page" in locals_for_with?locals_for_with.page:typeof page!=="undefined"?page:undefined,"prevEnabled" in locals_for_with?locals_for_with.prevEnabled:typeof prevEnabled!=="undefined"?prevEnabled:undefined,"title" in locals_for_with?locals_for_with.title:typeof title!=="undefined"?title:undefined));} catch (err) {pug_rethrow(err, pug_debug_filename, pug_debug_line, pug_debug_sources[pug_debug_filename]);};return pug_html;}