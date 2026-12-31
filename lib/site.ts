export const site = {
  title: "蓝顿",
  description: "蓝顿的个人博客，记录技术探索、生活感悟与成长轨迹",
  url: "https://landonblue.cn",
  // Public production links for posters, including previews.
  shareOrigin: "https://www.landonblue.cn",
  heroTitle: "思考·记录·分享",
  heroDesc:
    "一个热爱技术、热爱生活的普通人的小天地。这里记录着代码、学习、潜水与生活的点点滴滴。",
  socials: [
    { id: "x", label: "X", handle: "@JiabinLan", url: "https://x.com/JiabinLan" },
    { id: "github", label: "GitHub", handle: "wyml", url: "https://github.com/wyml" },
    { id: "zhihu", label: "知乎", handle: "知乎主页", url: "https://www.zhihu.com/people/shi-zai-bei-lin" },
  ],
  nav: [
    { href: "/", label: "首页" },
    { href: "/posts/", label: "文章" },
    { href: "/tags/", label: "标签" },
    { href: "/about/", label: "关于" },
  ],
} as const;

/** 每页文章数（对应 Hugo 的 paginate = 10） */
export const POSTS_PER_PAGE = 10;

/** 网站备案信息（公安网备案号未填写时不显示） */
export const beian = {
  icp: {
    number: "桂ICP备2020007823号-4",
    url: "https://beian.miit.gov.cn/",
  },
  police: {
    /** 形如「桂公网安备 4501030200XXXX号」 */
    number: "桂公网安备45012602000184号",
    /** 形如「https://beian.mps.gov.cn/#/query/webSearch?code=4501030200XXXX」 */
    url: "https://beian.mps.gov.cn/#/query/webSearch?code=45012602000184",
  },
} as const;
