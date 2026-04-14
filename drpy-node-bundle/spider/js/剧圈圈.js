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
    class_parse: '', // 覆盖模板的 class_parse，避免覆盖写死的分类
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
        let debugLog = [];
        try {
            debugLog.push('开始: ' + input);
            let htmlRes = await request(input, { withHeaders: true });
            let html = htmlRes.content || htmlRes.data || htmlRes.body || htmlRes;
            let cookies = [];
            if (htmlRes.headers && htmlRes.headers['set-cookie']) {
                let sc = htmlRes.headers['set-cookie'];
                if (Array.isArray(sc)) cookies.push(...sc.map(c => c.split(';')[0]));
                else if (typeof sc === 'string') cookies.push(sc.split(';')[0]);
            }
            debugLog.push('HTML: ' + (html ? html.length : 'null'));
            let match = html.match(/var player_aaaa=({.+?})</);
            if (!match) {
                return { parse: 0, url: 'error://未匹配到 player_aaaa, log: ' + debugLog.join('|') };
            }
            
            let player_aaaa;
            try {
                let jsonStr = match[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
                player_aaaa = JSON.parse(jsonStr);
            } catch(e) {
                return { parse: 0, url: 'error://json parse err: ' + e.message + ' | ' + match[1].substring(0, 50) };
            }
            let vid = unescape(player_aaaa.url);
            debugLog.push('RAW_URL: ' + player_aaaa.url.substring(0, 20));
            
            let apiUrl = rule.host + '/jx/api.php';
            let playerUrl = rule.host + '/jx/player.php?vid=' + encodeURIComponent(vid);
            let playerRes = await request(playerUrl, { 
                withHeaders: true, 
                headers: { 'Cookie': cookies.join('; '), 'Referer': input }
            });
            if (playerRes.headers && playerRes.headers['set-cookie']) {
                let sc = playerRes.headers['set-cookie'];
                if (Array.isArray(sc)) cookies.push(...sc.map(c => c.split(';')[0]));
                else if (typeof sc === 'string') cookies.push(sc.split(';')[0]);
            }
            
            let apiRes = await request(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'Referer': playerUrl,
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': rule.host,
                    'Cookie': cookies.join('; ')
                },
                data: 'vid=' + encodeURIComponent(vid)
            });
            debugLog.push('APIRES: ' + (apiRes ? apiRes.substring(0, 30) : 'null'));
            
            let json = JSON.parse(apiRes);
            if (json.code === 200 && json.data && json.data.url) {
                return { parse: 0, url: 'error://apiRes_' + json.data.url };
                let encrypted = json.data.url;
                
                function stdB64ToBinary(str) {
                    let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
                    let res = '';
                    let i = 0;
                    str = str.replace(/[^A-Za-z0-9\+\/\=]/g, '');
                    while (i < str.length) {
                        let enc1 = chars.indexOf(str.charAt(i++));
                        let enc2 = chars.indexOf(str.charAt(i++));
                        let enc3 = chars.indexOf(str.charAt(i++));
                        let enc4 = chars.indexOf(str.charAt(i++));
                        
                        let chr1 = (enc1 << 2) | (enc2 >> 4);
                        let chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
                        let chr3 = ((enc3 & 3) << 6) | enc4;
                        
                        res += String.fromCharCode(chr1);
                        if (enc3 !== 64) {
                            res += String.fromCharCode(chr2);
                        }
                        if (enc4 !== 64) {
                            res += String.fromCharCode(chr3);
                        }
                    }
                    return res;
                }

                function getMd5(str) {
                    if (typeof md5 === 'function') return md5(str);
                    return require('crypto').createHash('md5').update(str).digest('hex');
                }

                let key = getMd5('test');
                let decoded1 = stdB64ToBinary(encrypted);
                let len = key.length;
                let code = '';
                for (let i = 0; i < decoded1.length; i++) {
                    let k = i % len;
                    code += String.fromCharCode(decoded1.charCodeAt(i) ^ key.charCodeAt(k));
                }
                
                let decoded2 = stdB64ToBinary(code);
                let parts = decoded2.split('/');
                if (parts.length >= 3) {
                    function b64DecodeUtf8(str) {
                        let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
                        let res = '';
                        let i = 0;
                        str = str.replace(/[^A-Za-z0-9\+\/\=]/g, '');
                        while (i < str.length) {
                            let enc1 = chars.indexOf(str.charAt(i++));
                            let enc2 = chars.indexOf(str.charAt(i++));
                            let enc3 = chars.indexOf(str.charAt(i++));
                            let enc4 = chars.indexOf(str.charAt(i++));
                            
                            let chr1 = (enc1 << 2) | (enc2 >> 4);
                            let chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
                            let chr3 = ((enc3 & 3) << 6) | enc4;
                            
                            res += String.fromCharCode(chr1);
                            if (enc3 !== 64) {
                                res += String.fromCharCode(chr2);
                            }
                            if (enc4 !== 64) {
                                res += String.fromCharCode(chr3);
                            }
                        }
                        try {
                            return decodeURIComponent(escape(res));
                        } catch(e) {
                            return res;
                        }
                    }
                    
                    let arr1 = JSON.parse(b64DecodeUtf8(parts[1]));
                    let arr2 = JSON.parse(b64DecodeUtf8(parts[0]));
                    let str_b64 = parts.slice(2).join('/');
                    if (!str_b64) {
                        return { parse: 0, url: 'error://empty str_b64. parts=' + parts.length + ' cookies=' + cookies.join(';') + ' apiRes=' + apiRes.substring(0,50) };
                    }
                    let str = b64DecodeUtf8(str_b64);
                    
                    let res = '';
                    for(let i = 0; i < str.length; i++) {
                        let char = str[i];
                        if (/^[a-zA-Z]+$/.test(char) && arr2.includes(char)) {
                            res += arr1[arr2.indexOf(char)];
                        } else {
                            res += char;
                        }
                    }
                    if (!res) {
                        return { parse: 0, url: 'error://empty_res. arr1=' + arr1.length + ' arr2=' + arr2.length + ' str=' + str };
                    }
                    return { parse: 0, url: res };
                } else {
                    return { parse: 0, url: 'error://parts length < 3: ' + decoded2 + ', key: ' + key };
                }
            } else {
                return { parse: 0, url: 'error://json err: ' + apiRes };
            }
        } catch (e) {
            return { parse: 0, url: 'error://catch: ' + e.message + ', log: ' + debugLog.join('|') };
        }
        return input;
    }
};
