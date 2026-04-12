/*
@header({
  searchable: 2,
  filterable: 1,
  quickSearch: 0,
  title: '电影人生',
  类型: '影视',
  lang: 'ds',
})
*/

var rule = {
    title: '电影人生',
    host: 'https://dyrsok.com',
    headers: {
        'User-Agent': 'MOBILE_UA'
    },
    url: '/fyclass.html?page=fypage&class=fyfilter',
    filter_url: '{{fl.class}}&area={{fl.area}}&year={{fl.year}}&sort_field={{fl.sort}}',
    searchUrl: '/s.html?name=**',
    class_name: '电影&电视剧&综艺&动漫&短剧',
    class_url: 'dianying&dianshiju&zongyi&dongman&duanju',
    play_parse: true,
    filterable: 1,
    filter: {
        "dianying": [
            {key: 'class', name: '类型', value: [{n:'全部',v:''},{n:'剧情',v:'%E5%89%A7%E6%83%85'},{n:'喜剧',v:'%E5%96%9C%E5%89%A7'},{n:'动作',v:'%E5%8A%A8%E4%BD%9C'},{n:'爱情',v:'%E7%88%B1%E6%83%85'},{n:'科幻',v:'%E7%A7%91%E5%B9%BB'},{n:'动画',v:'%E5%8A%A8%E7%94%BB'},{n:'悬疑',v:'%E6%82%AC%E7%96%91'},{n:'惊悚',v:'%E6%83%8A%E6%82%9A'},{n:'恐怖',v:'%E6%81%90%E6%80%96'},{n:'犯罪',v:'%E7%8A%AF%E7%BD%AA'},{n:'战争',v:'%E6%88%98%E4%BA%89'},{n:'武侠',v:'%E6%AD%A6%E4%BE%A0'}]},
            {key: 'area', name: '地区', value: [{n:'全部',v:''},{n:'内地',v:'%E5%86%85%E5%9C%B0'},{n:'香港',v:'%E4%B8%AD%E5%9B%BD%E9%A6%99%E6%B8%AF'},{n:'台湾',v:'%E4%B8%AD%E5%9B%BD%E5%8F%B0%E6%B9%BE'},{n:'美国',v:'%E7%BE%8E%E5%9B%BD'},{n:'日本',v:'%E6%97%A5%E6%9C%AC'},{n:'韩国',v:'%E9%9F%A9%E5%9B%BD'},{n:'英国',v:'%E8%8B%B1%E5%9B%BD'}]},
            {key: 'year', name: '年份', value: [{n:'全部',v:''},{n:'2026',v:'2026'},{n:'2025',v:'2025'},{n:'2024',v:'2024'},{n:'2023',v:'2023'},{n:'2022',v:'2022'},{n:'2021',v:'2021'},{n:'2020',v:'2020'},{n:'2019',v:'2019'}]},
            {key: 'sort', name: '排序', value: [{n:'最新',v:'publish'},{n:'最热',v:'play_hot'},{n:'高分',v:'vote_average'}]}
        ],
        "dianshiju": [
            {key: 'class', name: '类型', value: [{n:'全部',v:''},{n:'剧情',v:'%E5%89%A7%E6%83%85'},{n:'爱情',v:'%E7%88%B1%E6%83%85'},{n:'喜剧',v:'%E5%96%9C%E5%89%A7'},{n:'悬疑',v:'%E6%82%AC%E7%96%91'},{n:'犯罪',v:'%E7%8A%AF%E7%BD%AA'},{n:'古装',v:'%E5%8F%A4%E8%A3%85'},{n:'都市',v:'%E9%83%BD%E5%B8%82'},{n:'战争',v:'%E6%88%98%E4%BA%89'},{n:'武侠',v:'%E6%AD%A6%E4%BE%A0'},{n:'谍战',v:'%E8%B0%8D%E6%88%98'}]},
            {key: 'area', name: '地区', value: [{n:'全部',v:''},{n:'内地',v:'%E5%86%85%E5%9C%B0'},{n:'香港',v:'%E4%B8%AD%E5%9B%BD%E9%A6%99%E6%B8%AF'},{n:'台湾',v:'%E4%B8%AD%E5%9B%BD%E5%8F%B0%E6%B9%BE'},{n:'美国',v:'%E7%BE%8E%E5%9B%BD'},{n:'日本',v:'%E6%97%A5%E6%9C%AC'},{n:'韩国',v:'%E9%9F%A9%E5%9B%BD'},{n:'英国',v:'%E8%8B%B1%E5%9B%BD'}]},
            {key: 'year', name: '年份', value: [{n:'全部',v:''},{n:'2026',v:'2026'},{n:'2025',v:'2025'},{n:'2024',v:'2024'},{n:'2023',v:'2023'},{n:'2022',v:'2022'},{n:'2021',v:'2021'},{n:'2020',v:'2020'},{n:'2019',v:'2019'}]},
            {key: 'sort', name: '排序', value: [{n:'最新',v:'publish'},{n:'最热',v:'play_hot'},{n:'高分',v:'vote_average'}]}
        ],
        "zongyi": [
            {key: 'class', name: '类型', value: [{n:'全部',v:''},{n:'真人秀',v:'%E7%9C%9F%E4%BA%BA%E7%A7%80'},{n:'脱口秀',v:'%E8%84%B1%E5%8F%A3%E7%A7%80'},{n:'音乐',v:'%E9%9F%B3%E4%B9%90'},{n:'搞笑',v:'%E6%90%9E%E7%AC%91'}]},
            {key: 'area', name: '地区', value: [{n:'全部',v:''},{n:'内地',v:'%E5%86%85%E5%9C%B0'},{n:'港台',v:'%E6%B8%AF%E5%8F%B0'},{n:'日韩',v:'%E6%97%A5%E9%9F%A9'},{n:'欧美',v:'%E6%AC%A7%E7%BE%8E'}]},
            {key: 'year', name: '年份', value: [{n:'全部',v:''},{n:'2026',v:'2026'},{n:'2025',v:'2025'},{n:'2024',v:'2024'},{n:'2023',v:'2023'},{n:'2022',v:'2022'},{n:'2021',v:'2021'}]},
            {key: 'sort', name: '排序', value: [{n:'最新',v:'publish'},{n:'最热',v:'play_hot'}]}
        ],
        "dongman": [
            {key: 'class', name: '类型', value: [{n:'全部',v:''},{n:'热血',v:'%E7%83%AD%E8%A1%80'},{n:'科幻',v:'%E7%A7%91%E5%B9%BB'},{n:'玄幻',v:'%E7%8E%84%E5%B9%BB'},{n:'冒险',v:'%E5%86%92%E9%99%A9'},{n:'推理',v:'%E6%8E%A8%E7%90%86'},{n:'搞笑',v:'%E6%90%9E%E7%AC%91'}]},
            {key: 'area', name: '地区', value: [{n:'全部',v:''},{n:'国漫',v:'%E5%9B%BD%E6%BC%AB'},{n:'日漫',v:'%E6%97%A5%E6%BC%AB'},{n:'欧美',v:'%E6%AC%A7%E7%BE%8E'}]},
            {key: 'year', name: '年份', value: [{n:'全部',v:''},{n:'2026',v:'2026'},{n:'2025',v:'2025'},{n:'2024',v:'2024'},{n:'2023',v:'2023'},{n:'2022',v:'2022'},{n:'2021',v:'2021'}]},
            {key: 'sort', name: '排序', value: [{n:'最新',v:'publish'},{n:'最热',v:'play_hot'}]}
        ],
        "duanju": [
            {key: 'class', name: '类型', value: [{n:'全部',v:''},{n:'都市',v:'%E9%83%BD%E5%B8%82'},{n:'古装',v:'%E5%8F%A4%E8%A3%85'},{n:'穿越',v:'%E7%A9%BF%E8%B6%8A'},{n:'逆袭',v:'%E9%80%86%E8%A2%AD'},{n:'神豪',v:'%E7%A5%9E%E8%B1%AA'}]},
            {key: 'sort', name: '排序', value: [{n:'最新',v:'publish'},{n:'最热',v:'play_hot'}]}
        ]
    },
    // lazy: `js:
    //     var url = input.startsWith('http') ? input : rule.host + input;
    //     input = { parse: 0, url: url, jx: 0 };
    //     return input;
    // `,
    推荐: '*',
    一级: 'a:has(.lazy-image);a&&title;img&&data-src;div.absolute.text-white&&Text;a&&href',
    二级: async function() {
        var d = [];
        try {
            let { input } = this;
            var html = await request(input);
            var VOD = {};
            var ld_match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
            if (ld_match) {
                var ld = JSON.parse(ld_match[1]);
                VOD.vod_name = ld.name || '';
                VOD.vod_pic = ld.image || '';
                if(ld.director && ld.director.name) VOD.vod_director = ld.director.name;
                if(ld.actor && ld.actor.length) VOD.vod_actor = ld.actor.map(function(it){ return it.name; }).join(',');
                VOD.vod_content = ld.description || '';
                VOD.vod_year = ld.year || '';
                if(ld.genre && ld.genre.length) VOD.type_name = ld.genre.join(',');
            }
            if (!VOD.vod_name) {
                var title_match = html.match(/<meta property="og:title" content="([^"]+)"/);
                if(title_match) VOD.vod_name = title_match[1].split('_')[0];
                var pic_match = html.match(/<meta property="og:image" content="([^"]+)"/);
                if(pic_match) VOD.vod_pic = pic_match[1];
                var desc_match = html.match(/<meta property="og:description" content="([^"]+)"/);
                if(desc_match) VOD.vod_content = desc_match[1];
            }
            var list_match = html.match(/var dyrs_vod_list = JSON\.parse\('([^']+)'\)/);
            if (list_match) {
                var raw_json = list_match[1].replace(/\\u0022/g, '"').replace(/\\\//g, '/');
                var list = JSON.parse(raw_json);
                var origins = [];
                list.forEach(function(it) {
                    if (origins.indexOf(it.origin) === -1) {
                        origins.push(it.origin);
                    }
                });
                VOD.vod_play_from = origins.join('$$$');
                var play_urls = [];
                origins.forEach(function(origin) {
                    var urls = [];
                    list.forEach(function(it) {
                        if (it.origin === origin) {
                            urls.push(it.title + '$' + it.url);
                        }
                    });
                    play_urls.push(urls.join('#'));
                });
                VOD.vod_play_url = play_urls.join('$$$');
            }
            return VOD;
        } catch(e) {
            log('二级解析报错:' + e.message);
        }
        return {};
    },
    搜索: '*',
};
