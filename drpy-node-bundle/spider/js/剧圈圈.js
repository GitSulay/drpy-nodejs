/*
@header({
  searchable: 2,
  filterable: 0,
  quickSearch: 0,
  title: '剧圈圈',
  类型: '影视',
  lang: 'ds',
})
*/

var rule = {
    title: '剧圈圈',
    模板: 'mxpro',
    host: 'https://www.jqqzx.cc',
    class_name: '电影&剧集&动漫&综艺&短剧',
    class_url: 'dianying&juji&dongman&zongyi&duanju',
    class_parse: '',
    url: '/type/fyclass/page/fypage.html',
    searchUrl: '/index.php/ajax/suggest?mid=1&wd=**',
    searchable: 2,
    quickSearch: 0,
    搜索: async function() {
        let { input } = this;
        let res = JSON.parse(await request(input));
        let items = [];
        if (res.list) {
            res.list.forEach(item => {
                items.push({
                    title: item.name,
                    img: item.pic,
                    desc: '',
                    url: '/vod/' + item.id + '.html'
                });
            });
        }
        return items;
    },
    lazy: async function() {
        let { input } = this;
        let ua = MOBILE_UA || 'Mozilla/5.0 (Linux; Android 12; Mobile) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36';
        try {
            function getContent(res) {
                return res && (res.content || res.data || res.body || res);
            }
            function getSetCookies(res) {
                let cookies = [];
                if (res && res.headers) {
                    let sc = res.headers['set-cookie'] || res.headers['Set-Cookie'];
                    if (Array.isArray(sc)) cookies.push(...sc.map(c => String(c).split(';')[0]));
                    else if (typeof sc === 'string') cookies.push(sc.split(';')[0]);
                }
                return cookies;
            }
            function mergeCookies(oldCookies, newCookies) {
                let dict = {};
                (oldCookies || []).forEach(c => {
                    let p = String(c).split('=');
                    if (p.length > 1) dict[p.shift().trim()] = p.join('=');
                });
                (newCookies || []).forEach(c => {
                    let p = String(c).split('=');
                    if (p.length > 1) dict[p.shift().trim()] = p.join('=');
                });
                return Object.keys(dict).map(k => k + '=' + dict[k]);
            }
            function stdB64Decode(str) {
                if (typeof base64Decode === 'function') {
                    try { return base64Decode(str); } catch (e) {}
                }
                let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
                let out = '';
                let i = 0;
                str = String(str || '').replace(/[^A-Za-z0-9\+\/\=]/g, '');
                while (i < str.length) {
                    let enc1 = chars.indexOf(str.charAt(i++));
                    let enc2 = chars.indexOf(str.charAt(i++));
                    let enc3 = chars.indexOf(str.charAt(i++));
                    let enc4 = chars.indexOf(str.charAt(i++));
                    let chr1 = (enc1 << 2) | (enc2 >> 4);
                    let chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
                    let chr3 = ((enc3 & 3) << 6) | enc4;
                    out += String.fromCharCode(chr1);
                    if (enc3 !== 64 && enc3 !== -1) out += String.fromCharCode(chr2);
                    if (enc4 !== 64 && enc4 !== -1) out += String.fromCharCode(chr3);
                }
                return out;
            }
            function getMd5(str) {
                if (typeof md5 === 'function') return md5(str);
                return require('crypto').createHash('md5').update(str).digest('hex');
            }
            function customStrDecode(enc) {
                let key = getMd5('test');
                let decoded1 = stdB64Decode(enc);
                let len = key.length;
                let code = '';
                for (let i = 0; i < decoded1.length; i++) {
                    let k = i % len;
                    code += String.fromCharCode(decoded1.charCodeAt(i) ^ key.charCodeAt(k));
                }
                return stdB64Decode(code);
            }
            function indexOfVal(arr, val) {
                return Array.isArray(arr) ? arr.indexOf(val) !== -1 : false;
            }
            function deString(arr1, arr2, str) {
                let res = '';
                let chars = String(str || '').split('');
                for (let i = 0; i < chars.length; i++) {
                    let ch = chars[i];
                    if (/^[a-zA-Z]+$/.test(ch) && indexOfVal(arr2, ch)) {
                        let idx = arr1.indexOf(ch);
                        res += idx > -1 ? arr2[idx] : ch;
                    } else {
                        res += ch;
                    }
                }
                return res;
            }
            function decodeApiUrl(enc) {
                let cleaned = String(enc || '').replace(/^error:\/\/apiRes_/, '');
                let decoded2 = customStrDecode(cleaned);
                let parts = decoded2.split('/');
                if (parts.length < 3) {
                    return { finalUrl: '', cleaned, decoded2, partsLen: parts.length };
                }
                let arr1Str = stdB64Decode(parts[1]);
                let arr2Str = stdB64Decode(parts[0]);
                let payload = stdB64Decode(parts.slice(2).join('/'));
                let arr1 = JSON.parse(arr1Str);
                let arr2 = JSON.parse(arr2Str);
                return {
                    finalUrl: deString(arr1, arr2, payload),
                    cleaned,
                    decoded2,
                    partsLen: parts.length,
                    arr1Str,
                    arr2Str,
                    payload
                };
            }
            function dbg(obj) {
                let s = JSON.stringify(obj, null, 2);
                if (s.length > 5000) s = s.slice(0, 5000);
                return {
                    parse: 0,
                    url: 'debug://' + encodeURIComponent(s)
                };
            }

            if (/^https?:\/\/.*\.(m3u8|mp4|flv|m4s)(\?.*)?$/i.test(input)) {
                return dbg({ stage: 'direct_input', input });
            }

            let htmlRes = await request(input, { withHeaders: true, headers: { 'User-Agent': ua, 'Referer': rule.host + '/' } });
            let html = getContent(htmlRes);
            let cookies = getSetCookies(htmlRes);
            let match = html && html.match(/var\s+player_aaaa\s*=\s*({[\s\S]*?})\s*<\/script>/);
            if (!match) {
                return dbg({
                    stage: 'no_player_aaaa',
                    input,
                    htmlType: typeof html,
                    htmlPreview: String(html || '').slice(0, 800)
                });
            }

            let player_aaaa = JSON.parse(match[1]);
            let pageVid = input;
            let playerVid = player_aaaa.url ? unescape(player_aaaa.url) : '';
            let playerUrl = rule.host + '/jx/player.php?vid=' + encodeURIComponent(pageVid);

            let playerRes = await request(playerUrl, {
                withHeaders: true,
                headers: {
                    'User-Agent': ua,
                    'Referer': input,
                    'Cookie': cookies.join('; ')
                }
            });
            cookies = mergeCookies(cookies, getSetCookies(playerRes));
            let playerHtml = getContent(playerRes);

            let apiRes = await request(rule.host + '/jx/api.php', {
                method: 'POST',
                headers: {
                    'User-Agent': ua,
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': rule.host,
                    'Referer': playerUrl,
                    'Cookie': cookies.join('; ')
                },
                data: 'vid=' + encodeURIComponent(pageVid)
            });

            let apiRaw = getContent(apiRes);
            let json = null;
            let jsonErr = '';
            try {
                json = typeof apiRaw === 'string' ? JSON.parse(apiRaw) : apiRaw;
            } catch (e) {
                jsonErr = String(e.message || e);
            }

            let decodeInfo = null;
            let decodeErr = '';
            if (json && json.data && json.data.url) {
                try {
                    decodeInfo = decodeApiUrl(json.data.url);
                } catch (e) {
                    decodeErr = String(e.message || e);
                }
            }

            return dbg({
                stage: 'full_chain',
                input,
                pageVid,
                playerVid,
                playerUrl,
                htmlResType: typeof htmlRes,
                htmlType: typeof html,
                htmlPreview: String(html || '').slice(0, 300),
                cookies,
                playerHtmlType: typeof playerHtml,
                playerHtmlPreview: String(playerHtml || '').slice(0, 500),
                apiResType: typeof apiRes,
                apiRawType: typeof apiRaw,
                apiRawPreview: typeof apiRaw === 'string' ? apiRaw.slice(0, 1200) : JSON.stringify(apiRaw).slice(0, 1200),
                jsonErr,
                json,
                decodeErr,
                decodeInfo
            });
        } catch (e) {
            return {
                parse: 0,
                url: 'debug://' + encodeURIComponent(JSON.stringify({
                    stage: 'catch',
                    input,
                    error: String(e.message || e),
                    stack: String(e.stack || '')
                }, null, 2))
            };
        }
    }
};
