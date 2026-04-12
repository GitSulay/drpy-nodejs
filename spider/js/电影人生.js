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
            {
                "key": "class",
                "name": "类型",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "剧情", "v": "%E5%89%A7%E6%83%85" },
                    { "n": "喜剧", "v": "%E5%96%9C%E5%89%A7" },
                    { "n": "动作", "v": "%E5%8A%A8%E4%BD%9C" },
                    { "n": "爱情", "v": "%E7%88%B1%E6%83%85" },
                    { "n": "惊悚", "v": "%E6%83%8A%E6%82%9A" },
                    { "n": "犯罪", "v": "%E7%8A%AF%E7%BD%AA" },
                    { "n": "院线", "v": "%E9%99%A2%E7%BA%BF" },
                    { "n": "悬疑", "v": "%E6%82%AC%E7%96%91" },
                    { "n": "恐怖", "v": "%E6%81%90%E6%80%96" },
                    { "n": "冒险", "v": "%E5%86%92%E9%99%A9" },
                    { "n": "奇幻", "v": "%E5%A5%87%E5%B9%BB" },
                    { "n": "科幻", "v": "%E7%A7%91%E5%B9%BB" },
                    { "n": "家庭", "v": "%E5%AE%B6%E5%BA%AD" },
                    { "n": "战争", "v": "%E6%88%98%E4%BA%89" },
                    { "n": "古装", "v": "%E5%8F%A4%E8%A3%85" },
                    { "n": "历史", "v": "%E5%8E%86%E5%8F%B2" },
                    { "n": "传记", "v": "%E4%BC%A0%E8%AE%B0" },
                    { "n": "武侠", "v": "%E6%AD%A6%E4%BE%A0" },
                    { "n": "动画", "v": "%E5%8A%A8%E7%94%BB" },
                    { "n": "音乐", "v": "%E9%9F%B3%E4%B9%90" }
                ]
            },
            {
                "key": "area",
                "name": "地区",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "内地", "v": "%E5%86%85%E5%9C%B0" },
                    { "n": "美国", "v": "%E7%BE%8E%E5%9B%BD" },
                    { "n": "中国香港", "v": "%E4%B8%AD%E5%9B%BD%E9%A6%99%E6%B8%AF" },
                    { "n": "日本", "v": "%E6%97%A5%E6%9C%AC" },
                    { "n": "英国", "v": "%E8%8B%B1%E5%9B%BD" },
                    { "n": "法国", "v": "%E6%B3%95%E5%9B%BD" },
                    { "n": "韩国", "v": "%E9%9F%A9%E5%9B%BD" },
                    { "n": "加拿大", "v": "%E5%8A%A0%E6%8B%BF%E5%A4%A7" },
                    { "n": "德国", "v": "%E5%BE%B7%E5%9B%BD" },
                    { "n": "中国台湾", "v": "%E4%B8%AD%E5%9B%BD%E5%8F%B0%E6%B9%BE" },
                    { "n": "印度", "v": "%E5%8D%B0%E5%BA%A6" },
                    { "n": "意大利", "v": "%E6%84%8F%E5%A4%A7%E5%88%A9" },
                    { "n": "其它地区", "v": "%E5%85%B6%E5%AE%83%E5%9C%B0%E5%8C%BA" },
                    { "n": "西班牙", "v": "%E8%A5%BF%E7%8F%AD%E7%89%99" },
                    { "n": "澳大利亚", "v": "%E6%BE%B3%E5%A4%A7%E5%88%A9%E4%BA%9A" },
                    { "n": "泰国", "v": "%E6%B3%B0%E5%9B%BD" },
                    { "n": "俄罗斯", "v": "%E4%BF%84%E7%BD%97%E6%96%AF" },
                    { "n": "比利时", "v": "%E6%AF%94%E5%88%A9%E6%97%B6" },
                    { "n": "丹麦", "v": "%E4%B8%B9%E9%BA%A6" },
                    { "n": "墨西哥", "v": "%E5%A2%A8%E8%A5%BF%E5%93%A5" }
                ]
            },
            {
                "key": "year",
                "name": "年份",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "2026", "v": "2026" },
                    { "n": "2025", "v": "2025" },
                    { "n": "2024", "v": "2024" },
                    { "n": "2023", "v": "2023" },
                    { "n": "2022", "v": "2022" },
                    { "n": "2021", "v": "2021" },
                    { "n": "2020", "v": "2020" },
                    { "n": "2019", "v": "2019" },
                    { "n": "2018", "v": "2018" },
                    { "n": "2017", "v": "2017" },
                    { "n": "2016", "v": "2016" },
                    { "n": "2015", "v": "2015" },
                    { "n": "2014", "v": "2014" },
                    { "n": "2013", "v": "2013" },
                    { "n": "2012", "v": "2012" },
                    { "n": "2011", "v": "2011" },
                    { "n": "2010", "v": "2010" },
                    { "n": "2009", "v": "2009" },
                    { "n": "2008", "v": "2008" },
                    { "n": "2007", "v": "2007" },
                    { "n": "2006", "v": "2006" },
                    { "n": "2005", "v": "2005" },
                    { "n": "2004", "v": "2004" },
                    { "n": "2003", "v": "2003" },
                    { "n": "2002", "v": "2002" },
                    { "n": "2001", "v": "2001" },
                    { "n": "2000", "v": "2000" }
                ]
            },
            {
                "key": "sort_field",
                "name": "排序",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "电影", "v": "play_hot" },
                    { "n": "热度", "v": "play_hot" },
                    { "n": "年份", "v": "year" },
                    { "n": "Tmdb评分", "v": "vote_average" },
                    { "n": "出版日期", "v": "publish" }
                ]
            }
        ],
        "dianshiju": [
            {
                "key": "class",
                "name": "类型",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "剧情", "v": "%E5%89%A7%E6%83%85" },
                    { "n": "爱情", "v": "%E7%88%B1%E6%83%85" },
                    { "n": "喜剧", "v": "%E5%96%9C%E5%89%A7" },
                    { "n": "悬疑", "v": "%E6%82%AC%E7%96%91" },
                    { "n": "犯罪", "v": "%E7%8A%AF%E7%BD%AA" },
                    { "n": "古装", "v": "%E5%8F%A4%E8%A3%85" },
                    { "n": "惊悚", "v": "%E6%83%8A%E6%82%9A" },
                    { "n": "奇幻", "v": "%E5%A5%87%E5%B9%BB" },
                    { "n": "动作", "v": "%E5%8A%A8%E4%BD%9C" },
                    { "n": "家庭", "v": "%E5%AE%B6%E5%BA%AD" },
                    { "n": "都市", "v": "%E9%83%BD%E5%B8%82" },
                    { "n": "科幻", "v": "%E7%A7%91%E5%B9%BB" },
                    { "n": "历史", "v": "%E5%8E%86%E5%8F%B2" },
                    { "n": "战争", "v": "%E6%88%98%E4%BA%89" },
                    { "n": "冒险", "v": "%E5%86%92%E9%99%A9" },
                    { "n": "武侠", "v": "%E6%AD%A6%E4%BE%A0" },
                    { "n": "青春", "v": "%E9%9D%92%E6%98%A5" },
                    { "n": "恐怖", "v": "%E6%81%90%E6%80%96" },
                    { "n": "传记", "v": "%E4%BC%A0%E8%AE%B0" },
                    { "n": "谍战", "v": "%E8%B0%8D%E6%88%98" }
                ]
            }
        ],
        "zongyi": [
            {
                "key": "class",
                "name": "类型",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "真人秀", "v": "%E7%9C%9F%E4%BA%BA%E7%A7%80" },
                    { "n": "大陆综艺", "v": "%E5%A4%A7%E9%99%86%E7%BB%BC%E8%89%BA" },
                    { "n": "综艺", "v": "%E7%BB%BC%E8%89%BA" },
                    { "n": "纪录片", "v": "%E7%BA%AA%E5%BD%95%E7%89%87" },
                    { "n": "脱口秀", "v": "%E8%84%B1%E5%8F%A3%E7%A7%80" },
                    { "n": "音乐", "v": "%E9%9F%B3%E4%B9%90" },
                    { "n": "晚会", "v": "%E6%99%9A%E4%BC%9A" },
                    { "n": "喜剧", "v": "%E5%96%9C%E5%89%A7" },
                    { "n": "相声", "v": "%E7%9B%B8%E5%A3%B0" },
                    { "n": "歌舞", "v": "%E6%AD%8C%E8%88%9E" },
                    { "n": "日韩综艺", "v": "%E6%97%A5%E9%9F%A9%E7%BB%BC%E8%89%BA" },
                    { "n": "欧美综艺", "v": "%E6%AC%A7%E7%BE%8E%E7%BB%BC%E8%89%BA" },
                    { "n": "游戏", "v": "%E6%B8%B8%E6%88%8F" },
                    { "n": "爱情", "v": "%E7%88%B1%E6%83%85" },
                    { "n": "生活", "v": "%E7%94%9F%E6%B4%BB" },
                    { "n": "音乐舞台", "v": "%E9%9F%B3%E4%B9%90%E8%88%9E%E5%8F%B0" },
                    { "n": "剧情", "v": "%E5%89%A7%E6%83%85" },
                    { "n": "纪录片 真人秀", "v": "%E7%BA%AA%E5%BD%95%E7%89%87+%E7%9C%9F%E4%BA%BA%E7%A7%80" },
                    { "n": "文化", "v": "%E6%96%87%E5%8C%96" },
                    { "n": "历史", "v": "%E5%8E%86%E5%8F%B2" }
                ]
            }
        ],
        "dongman": [
            {
                "key": "class",
                "name": "类型",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "冒险", "v": "%E5%86%92%E9%99%A9" },
                    { "n": "奇幻", "v": "%E5%A5%87%E5%B9%BB" },
                    { "n": "科幻", "v": "%E7%A7%91%E5%B9%BB" },
                    { "n": "搞笑", "v": "%E6%90%9E%E7%AC%91" },
                    { "n": "都市", "v": "%E9%83%BD%E5%B8%82" },
                    { "n": "战斗", "v": "%E6%88%98%E6%96%97" },
                    { "n": "日常", "v": "%E6%97%A5%E5%B8%B8" },
                    { "n": "玄幻", "v": "%E7%8E%84%E5%B9%BB" },
                    { "n": "恋爱", "v": "%E6%81%8B%E7%88%B1" },
                    { "n": "悬疑", "v": "%E6%82%AC%E7%96%91" },
                    { "n": "动物", "v": "%E5%8A%A8%E7%89%A9" },
                    { "n": "古风", "v": "%E5%8F%A4%E9%A3%8E" },
                    { "n": "治愈", "v": "%E6%B2%BB%E6%84%88" },
                    { "n": "魔幻科幻", "v": "%E9%AD%94%E5%B9%BB%E7%A7%91%E5%B9%BB" },
                    { "n": "异能", "v": "%E5%BC%82%E8%83%BD" },
                    { "n": "真人", "v": "%E7%9C%9F%E4%BA%BA" },
                    { "n": "合家欢", "v": "%E5%90%88%E5%AE%B6%E6%AC%A2" },
                    { "n": "少年", "v": "%E5%B0%91%E5%B9%B4" },
                    { "n": "音乐", "v": "%E9%9F%B3%E4%B9%90" },
                    { "n": "竞技", "v": "%E7%AB%9E%E6%8A%80" }
                ]
            }
        ],
        "duanju": [
            {
                "key": "class",
                "name": "类型",
                "value": [
                    { "n": "全部", "v": "" },
                    { "n": "短剧", "v": "%E7%9F%AD%E5%89%A7" },
                    { "n": "剧情", "v": "%E5%89%A7%E6%83%85" },
                    { "n": "爱情", "v": "%E7%88%B1%E6%83%85" },
                    { "n": "爽文", "v": "%E7%88%BD%E6%96%87" },
                    { "n": "古装", "v": "%E5%8F%A4%E8%A3%85" },
                    { "n": "短片", "v": "%E7%9F%AD%E7%89%87" },
                    { "n": "奇幻", "v": "%E5%A5%87%E5%B9%BB" },
                    { "n": "喜剧", "v": "%E5%96%9C%E5%89%A7" },
                    { "n": "悬疑", "v": "%E6%82%AC%E7%96%91" },
                    { "n": "玄幻", "v": "%E7%8E%84%E5%B9%BB" },
                    { "n": "都市", "v": "%E9%83%BD%E5%B8%82" },
                    { "n": "穿越", "v": "%E7%A9%BF%E8%B6%8A" },
                    { "n": "犯罪", "v": "%E7%8A%AF%E7%BD%AA" },
                    { "n": "家庭", "v": "%E5%AE%B6%E5%BA%AD" },
                    { "n": "同性", "v": "%E5%90%8C%E6%80%A7" },
                    { "n": "科幻", "v": "%E7%A7%91%E5%B9%BB" },
                    { "n": "武侠", "v": "%E6%AD%A6%E4%BE%A0" },
                    { "n": "惊悚", "v": "%E6%83%8A%E6%82%9A" },
                    { "n": "冒险", "v": "%E5%86%92%E9%99%A9" },
                    { "n": "动作", "v": "%E5%8A%A8%E4%BD%9C" }
                ]
            }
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
