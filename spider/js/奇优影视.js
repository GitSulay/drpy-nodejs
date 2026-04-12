/*
@header({
  searchable: 2,
  filterable: 0,
  quickSearch: 0,
  title: '奇优影视',
  类型: '影视',
  lang: 'ds',
})
*/

var rule = {
    title: '奇优影视',
    host: 'http://www.dyxz4.com',
    url: '/list/fyclass_fypage.html',
    searchUrl: '/search.php#searchword=**;post',
    searchable: 2,
    quickSearch: 0,
    headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'
    },
    class_name: '电影&电视剧&动漫&综艺&伦理',
    class_url: '1&2&3&4&6',
    play_parse: true,
    lazy: `js: return input;`,
    limit: 6,
    推荐: '.stui-vodlist li;a&&title;a&&data-original;.pic-text&&Text;a&&href',
    一级: '.stui-vodlist li;a&&title;a&&data-original;.pic-text&&Text;a&&href',
    二级: {
        title: 'h1.line1&&Text',
        img: '.stui-content__thumb .lazyload&&data-original',
        desc: '.stui-content__detail p.data:eq(2)&&Text',
        content: '#desc .col-pd&&Text',
        tabs: '.nav-tabs a',
        lists: '.stui-content__playlist li'
    },
    搜索: '.stui-vodlist__media li;a.v-thumb&&title;a.v-thumb&&data-original;.pic-text&&Text;a.v-thumb&&href'
}
