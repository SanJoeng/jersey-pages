/* =========================================================================
   邓泽西官网 · 内容文件
   已有演出的图片、视频和音乐平台链接在这里更新。新增演出请同步 index.html。

   · 图片和视频先放进 assets 文件夹，这里只写文件名，例如 'redwave-1.jpg'
   · 还没有的内容留空（''），页面会自动用备用样式，不会报错
   · 写着「待补」的，就是现在还缺的内容
   ========================================================================= */
window.DZX = {

  /* file 为本地正片，clip 为无声预览，bv 为 B 站备用入口 */
  mv: {
    toxic: { title:'《毒蘑菇》Official MV', len:'2:17', bv:'BV1YzXkB3Exp', file:'film-toxic.mp4', clip:'clip-toxic.mp4' },
    magic: { title:'《可我不会魔法》Official MV', len:'3:11', bv:'BV13rQwB9EPn', file:'film-magic.mp4', clip:'clip-magic.mp4' }
  },

  listen: {
    qq:'https://c6.y.qq.com/base/fcgi-bin/u?__=sdPjwPtdUx0s',
    qishui:'https://qishui.douyin.com/s/i46pgr4x/'
  },

  logos: {
    netease:'logo-netease.webp', qq:'logo-qq.jpg', qishui:'logo-qishui.jpg',
    coach:'brand-coach.png', on:'brand-on.png'
  },

  /* 照片墙展示三组封面，点击封面查看同组照片 */
  group: [
    { label:'REDwave Stage', names:'范晓萱', photos:[
      ['guest-fan-1.webp','邓泽西与范晓萱 · REDwave Stage'],
      ['guest-fan-2.webp','REDwave Stage · 现场全景'],
      ['redwave-group.webp','REDwave Stage 第一期 · 北京站合影 · 美丽唱片']
    ] },
    { label:'一打歌儿', names:'Alexia', photos:[
      ['guest-alexia-1.webp','邓泽西与 Alexia · 一打歌儿'],
      ['guest-alexia-2.webp','邓泽西与 Alexia · 瀑布前的合唱']
    ] },
    { label:'巡演嘉宾', names:'汉堡黄、h3r3', photos:[
      ['guest-hamburg-1.webp','巡演 · 与汉堡黄合唱'],
      ['guest-hamburg-2.webp','巡演 · 与汉堡黄同台'],
      ['guest-hamburg-3.webp','巡演 · 汉堡黄与团队后台合影'],
      ['guest-hamburg-4.webp','巡演 · 与汉堡黄及观众合影'],
      ['guest-h3r3.webp','巡演 · 与 h3r3 及观众合影']
    ] }
  ],

  covers: { apple:'cover-apple.jpg', bambu:'cover-bambu.jpg', jameson:'cover-jameson.jpg', apple2:'cover-apple2.jpg', on:'cover-on.jpg', coach:'cover-coach.jpg', cadillac:'cover-cadillac.jpg' },
  films: { apple:'film-apple.mp4', bambu:'film-bambu.mp4', jameson:'film-jameson.mp4', apple2:'film-apple2.mp4', on:'film-on.mp4', coach:'film-coach.mp4', cadillac:'film-cadillac.mp4' },

  /* ---------- 商务联系（可选）：填了会出现在「下班」那一页 ---------- */
  contact: { email:'', wechat:'' },

  /* ---------- 演出 ----------
     background 可选的舞台背景图，默认取 photos 第一张
     sidePhoto 指定现场照封面，未指定时使用 poster 海报或文字海报
     ratio  海报的宽 / 高，例如 1200 / 1600；不写按 3 : 4.4 裁切
     photos 现场照片文件名，按顺序显示，第一张会放大
     videos 视频链接：t 标题，s 来源，href 网址 */
  shows: {
    tour25: {
      tag:'个人巡演', title:'个人巡演「我在第25小时开启」', short:'第25小时',
      meta:['2026.06 起','10 座城市','Livehouse 场均售票 500 人次'],
      poster:'poster-25.jpg', ratio:1200 / 1880,
      desc:'以「24 小时之外的第 25 小时」为概念，用原创歌曲、现场编排与舞台呈现，把专辑里的个人叙事延伸成一场连续的现场体验。',
      photos:['tour25-1.jpg','tour25-2.jpg','tour25-3.jpg','tour25-6.jpg','tour25-5.jpg','tour25-4.jpg','tour25-10.jpg','tour25-8.jpg','tour25-11.jpg','tour25-7.jpg','tour25-9.jpg','tour25-12.jpg'],
      videos:[
        { t:'泽是 VLOG 04 · 广深巡演日记', s:'抖音 · 邓泽西工作室', href:'https://www.douyin.com/video/7660409404177253605/' },
      ]
    },
    soda: {
      tag:'音乐节', title:'武汉汽水音乐节', short:'汽水音乐节',
      meta:['2026.05.30','武汉 · INTIME 音乐公园','15:05–15:45'],
      venueShort:'武汉 · INTIME', sidePhoto:'soda-jersey.jpg', poster:'music-fest.jpg', lineup:'lineup-soda.webp', ratio:1772 / 2364,
      desc:'汽水音乐 × 抖音音乐节武汉站首日，邓泽西在龟山脚下的 INTIME 音乐公园登台。',
      photoLabel:'音乐节现场',
      photos:['soda-jersey.jpg','soda-crowd.jpg','soda-tower.jpg'],
      captions:{
        'soda-jersey.jpg':'邓泽西 · 武汉汽水音乐节 · 抖音 @三皮Boo',
        'soda-crowd.jpg':'武汉汽水音乐节 · 日落时的观众席 · 长江日报记者詹松摄',
        'soda-tower.jpg':'武汉汽水音乐节 · 龟山电视塔下的舞台 · 长江日报记者王娟摄'
      },
      videos:[
        { t:'毒蘑菇', s:'抖音 · 汽水音乐节官方 · 00:31', href:'https://www.douyin.com/video/7645628636833516842/' },
        { t:'成为“我”的凭证', s:'抖音 · 随机電波直拍 · 00:32', href:'https://www.douyin.com/video/7646245023679736959/' },
        { t:'泽是 VLOG 02 · 音乐节彩蛋', s:'抖音 · 邓泽西工作室', href:'https://www.douyin.com/video/7647110872480926991/' }
      ]
    },
    wuzhen: {
      tag:'戏剧节', title:'哔哩哔哩 × 乌镇戏剧节「夜游神」', short:'夜游神',
      meta:['2026.10.22','乌镇西栅运河路 1 号','21:50–22:20'],
      poster:'poster-wuzhen.webp', lineup:'lineup-wuzhen.jpg', ratio:1080 / 1920,
      desc:'第十三届乌镇戏剧节「新世代之夜」，邓泽西与闵原、橘子海、海龟先生同场，登上「夜游神」音乐现场。',
      photos:['wuzhen-stage.webp'],
      captions:{'wuzhen-stage.webp':'乌镇戏剧节「夜游神」 · 邓泽西手举蘑菇灯演唱'},
      videos:[
        { t:'邓泽西 · 夜游神现场', s:'抖音 · 成都娱乐帮 · 01:57', cover:'wuzhen-cover.jpg', href:'https://www.douyin.com/video/7699502423551819621/' }
      ]
    },
    switch: {
      background:'live-switch.webp', tag:'年度专场', title:'专场演出「幻醒之夜」', short:'幻醒之夜',
      meta:['2026.11.13','广州','MAO Livehouse 广州中大店一号馆','20:00'],
      poster:'switch-poster.jpg', ratio:900 / 1238,
      desc:'以「魔女第一次睁眼」为概念：经历万千色彩汇入眼中的魔女，选择「跳」入新的创作阶段。是《GO JERSEY GO》阶段的终点，也是下一个泽西的起点。',
      photos:['switch-1.jpg','switch-2.jpg','switch-3.jpg','switch-4.jpg','switch-5.jpg','switch-6.jpg','switch-7.jpg','switch-8.jpg','switch-9.jpg','switch-10.jpg','switch-11.jpg','switch-12.jpg'],
      videos:[
        { t:'概念片', s:'哔哩哔哩 · 邓泽西', href:'https://www.bilibili.com/video/BV1hjxF6QEqt/' },
        { t:'概念片', s:'小红书', href:'https://xhslink.com/o/AyKfCdqpqnk' },
      ]
    },
    redwave: {
      tag:'音乐现场', title:'小红书 REDwave Stage', short:'REDwave',
      meta:['2026.11.28','北京','小红书 · 第一期'],  // 待补：具体场地
      poster:'', // 待补正式海报
      sidePhoto:'guest-fan-1.webp',
      desc:'小红书 REDwave Stage，邓泽西与范晓萱在现场聊音乐。',
      background:'guest-fan-2.webp',
      photos:['guest-fan-1.webp','guest-fan-2.webp','redwave-group.webp'],
      thumbs:{'redwave-group.webp':'redwave-thumb.jpg'},
      captions:{
        'guest-fan-1.webp':'邓泽西与范晓萱 · REDwave Stage',
        'guest-fan-2.webp':'REDwave Stage · 北京站现场',
        'redwave-group.webp':'REDwave Stage 第一期 · 北京站合影 · 美丽唱片'
      },
      videoLabel:'节目片段',
      videos:[{t:'范晓萱 · REDwave Stage 第一期', s:'哔哩哔哩 · 直播剪辑', href:'https://www.bilibili.com/video/BV11y1uzAE7U/'}]
    }
  }
};
