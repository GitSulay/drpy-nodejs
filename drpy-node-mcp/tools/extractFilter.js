import axios from 'axios';
import * as cheerio from 'cheerio';
import zlib from 'zlib';

export async function extractFilter(urls, isGzip = false) {
    try {
        let urlList = Array.isArray(urls) ? urls : [urls];
        let drpyFilter = {};

        for (let baseUrl of urlList) {
            const { data: html } = await axios.get(baseUrl, {
                headers: { 'User-Agent': 'MOBILE_UA' }
            });
            const $ = cheerio.load(html);
            
            const links = $('a').toArray();
            links.forEach(a => {
                let href = $(a).attr('href');
                if (href && (href.includes('.html?') || href.startsWith('?'))) {
                    let text = $(a).text().trim();
                    let typeName = '*';
                    let keyName = '';
                    let val = '';

                    if (href.startsWith('?')) {
                        // 适配 /list/1.html 的相对路径筛选，如 ?order=time
                        let matchUrl = baseUrl.match(/\/([^/.]+)\.html/);
                        if (matchUrl) typeName = matchUrl[1];
                        let matchHref = href.match(/\?(.*?)=([^&]+)/);
                        if (matchHref) {
                            keyName = matchHref[1];
                            val = matchHref[2];
                        }
                    } else {
                        // 适配 /dianying.html?class=%E5%89%A7%E6%83%85 等常见格式
                        let match = href.match(/\/([^/.]+)\.html\?(.*?)=([^&]+)/);
                        if (match) {
                            typeName = match[1]; // e.g. dianying
                            keyName = match[2];  // e.g. class, area, year
                            val = match[3]; // encode value
                        }
                    }

                    if (keyName && val !== undefined) {
                        // 过滤掉 page 等无效的筛选项
                        if (['page', 'p', 'pg'].includes(keyName.toLowerCase())) return;

                        if (text === '全部' || text === '全部类型' || text === '全部地区' || text === '全部年份') val = '';
                        
                        if (!drpyFilter[typeName]) drpyFilter[typeName] = {};
                        if (!drpyFilter[typeName][keyName]) drpyFilter[typeName][keyName] = [];
                        
                        if (!drpyFilter[typeName][keyName].find(x => x.n === text)) {
                            drpyFilter[typeName][keyName].push({n: text, v: val});
                        }
                    }
                }
            });
        }
        
        let finalFilter = {};
        const keyNameMap = {
            'class': '类型',
            'area': '地区',
            'year': '年份',
            'sort': '排序',
            'sort_field': '排序',
            'by': '排序',
            'order': '排序'
        };
        
        for (let type in drpyFilter) {
            finalFilter[type] = [];
            for (let key in drpyFilter[type]) {
                let vals = drpyFilter[type][key];
                
                // Ensure "全部" is at the front if it exists
                let allIdx = vals.findIndex(x => x.n.includes('全部') || x.v === '');
                if (allIdx > 0) {
                    let all = vals.splice(allIdx, 1)[0];
                    all.n = '全部';
                    all.v = '';
                    vals.unshift(all);
                } else if (allIdx === -1) {
                    vals.unshift({n: '全部', v: ''});
                }
                
                finalFilter[type].push({
                    key: key,
                    name: keyNameMap[key] || key,
                    value: vals
                });
            }
        }
        
        if (isGzip) {
            let jsonStr = JSON.stringify(finalFilter);
            let zipped = zlib.gzipSync(Buffer.from(jsonStr));
            return zipped.toString('base64');
        }
        return finalFilter;
    } catch(e) {
        console.error(e.message);
        return null;
    }
}