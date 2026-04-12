import axios from 'axios';
import * as cheerio from 'cheerio';

export async function extractFilter(baseUrl) {
    try {
        const { data: html } = await axios.get(baseUrl, {
            headers: { 'User-Agent': 'MOBILE_UA' }
        });
        const $ = cheerio.load(html);
        
        let drpyFilter = {};
        
        const links = $('a').toArray();
        links.forEach(a => {
            let href = $(a).attr('href');
            if (href && href.includes('.html?')) {
                let text = $(a).text().trim();
                // 适配 /dianying.html?class=%E5%89%A7%E6%83%85 等常见格式
                let match = href.match(/\/([^.]+)\.html\?(.*?)=(.*)/);
                if (match) {
                    let typeName = match[1]; // e.g. dianying
                    let keyName = match[2];  // e.g. class, area, year
                    let val = match[3].split('&')[0]; // encode value
                    
                    if (text === '全部' || text === '全部类型' || text === '全部地区' || text === '全部年份') val = '';
                    
                    if (!drpyFilter[typeName]) drpyFilter[typeName] = {};
                    if (!drpyFilter[typeName][keyName]) drpyFilter[typeName][keyName] = [];
                    
                    if (!drpyFilter[typeName][keyName].find(x => x.n === text)) {
                        drpyFilter[typeName][keyName].push({n: text, v: val});
                    }
                }
            }
        });
        
        let finalFilter = {};
        const keyNameMap = {
            'class': '类型',
            'area': '地区',
            'year': '年份',
            'sort': '排序',
            'sort_field': '排序',
            'by': '排序'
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
        
        return finalFilter;
    } catch(e) {
        console.error(e.message);
        return null;
    }
}