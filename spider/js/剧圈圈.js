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
            function b64DecodeUtf8(str) {
                let res = stdB64Decode(str);
                try {
                    return decodeURIComponent(escape(res));
                } catch (e) {
                    return res;
                }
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
                        res += arr1[arr2.indexOf(ch)];
                    } else {
                        res += ch;
                    }
                }
                return res;
            }
            function decodeApiUrl(enc) {
                enc = String(enc || '').replace(/^error:\/\/apiRes_/, '');
                let decoded2 = customStrDecode(enc);
                let parts = decoded2.split('/');
                if (parts.length < 3) return '';
                let arr1 = JSON.parse(b64DecodeUtf8(parts[1]));
                let arr2 = JSON.parse(b64DecodeUtf8(parts[0]));
                let payload = b64DecodeUtf8(parts.slice(2).join('/'));
                return deString(arr1, arr2, payload);
            }
            function wrapResult(url, referer) {
                return {
                    parse: 0,
                    url: url,
                    header: {
                        'User-Agent': ua,
                        'Referer': referer || rule.host + '/'
                    }
                };
            }

            if (/^error:\/\/apiRes_/i.test(input)) {
                let u = decodeApiUrl(input);
                if (/^https?:\/\//i.test(u)) return wrapResult(u, rule.host + '/jx/player.php');
            }

            if (/^https?:\/\/.*\.(m3u8|mp4|flv|m4s)(\?.*)?$/i.test(input)) {
                return wrapResult(input, rule.host + '/');
            }

            let htmlRes = await request(input, { withHeaders: true, headers: { 'User-Agent': ua, 'Referer': rule.host + '/' } });
            let html = getContent(htmlRes);
            let cookies = getSetCookies(htmlRes);
            let match = html && html.match(/var\s+player_aaaa\s*=\s*({[\s\S]*?})\s*<\/script>/);
            if (!match) {
                return { parse: 1, url: input };
            }

            let player_aaaa = JSON.parse(match[1]);
            let vid = player_aaaa.url ? unescape(player_aaaa.url) : '';
            if (!vid) {
                return { parse: 1, url: input };
            }

            if (/^https?:\/\/.*\.(m3u8|mp4|flv|m4s)(\?.*)?$/i.test(vid)) {
                return wrapResult(vid, input);
            }

            let playerUrl = rule.host + '/jx/player.php?vid=' + encodeURIComponent(vid);
            let playerRes = await request(playerUrl, {
                withHeaders: true,
                headers: {
                    'User-Agent': ua,
                    'Referer': input,
                    'Cookie': cookies.join('; ')
                }
            });
            cookies = mergeCookies(cookies, getSetCookies(playerRes));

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
                data: 'vid=' + encodeURIComponent(vid)
            });

            let json = typeof apiRes === 'string' ? JSON.parse(apiRes) : apiRes;
            if (!json || json.code !== 200 || !json.data || !json.data.url) {
                return { parse: 1, url: input };
            }

            let finalUrl = decodeApiUrl(json.data.url);
            if (/^https?:\/\//i.test(finalUrl)) {
                return wrapResult(finalUrl, playerUrl);
            }

            if (/^error:\/\/apiRes_/i.test(json.data.url)) {
                let u2 = decodeApiUrl(json.data.url);
                if (/^https?:\/\//i.test(u2)) return wrapResult(u2, playerUrl);
            }

            return { parse: 1, url: input };
        } catch (e) {
            return { parse: 1, url: input };
        }
    }
};
