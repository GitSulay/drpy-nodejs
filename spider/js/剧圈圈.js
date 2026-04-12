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
    lazy: 'js: return input;'
};
