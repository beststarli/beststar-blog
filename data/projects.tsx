export type Tag = {
    label: string
    description: string
    color: string
}

export type TagType =
    | 'favorite'
    | 'opensource'
    | 'product'
    | 'design'
    | 'large'
    | 'personal'

export type ProjectType = 'web' | 'app' | 'commerce' | 'personal' | 'toy' | 'other'

export const projectTypeMap = {
    web: '🖥️ 项目',
    app: '💫 应用',
    commerce: '🛒 商业项目',
    personal: '👨‍💻 个人',
    toy: '🔫 玩具',
    other: '🗃️ 其他',
}

export type Project = {
    title: string
    description: string
    preview?: string
    website: string
    source?: string | null
    tags: TagType[]
    type: ProjectType
}

export const Tags: Record<TagType, Tag> = {
    favorite: {
        label: '喜爱',
        description: '我最喜欢的网站，一定要去看看!',
        color: '#e9669e',
    },
    opensource: {
        label: '开源',
        description: '开源项目可以提供灵感!',
        color: '#39ca30',
    },
    product: {
        label: '产品',
        description: '与产品相关的项目!',
        color: '#dfd545',
    },
    design: {
        label: '设计',
        description: '设计漂亮的网站!',
        color: '#a44fb7',
    },
    large: {
        label: '大型',
        description: '大型项目，远多于平均数的页面',
        color: '#8c2f00',
    },
    personal: {
        label: '个人',
        description: '个人项目',
        color: '#12affa',
    },
}

export const TagList = Object.keys(Tags) as TagType[]

export const projects: Project[] = [
    {
        title: '江苏省长江崩岸预警应用系统',
        description: '针对长江民主沙岸段崩岸风险预警监测与报警系统',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/bengan.png',
        website: 'https://github.com/beststarli/bc-front',
        tags: ['design', 'product', 'large', 'favorite'],
        type: 'web',
    },
    {
        title: '交互式水动力建模与模拟平台',
        description: '支持香港北部都会区建设的城市洪涝灾害仿真模拟系统',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/gridman.png',
        website: 'https://github.com/beststarli/gridman',
        source: 'https://github.com/beststarli/gridman',
        tags: ['opensource', 'design', 'product', 'large', 'favorite'],
        type: 'web',
    },
    {
        title: '港口水环境与生态动力学精细化模拟平台',
        description: '水动力、水质与生态多模型耦合的港口水环境仿真系统',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/condition.png',
        website: 'https://github.com/beststarli/water-condition-v2',
        source: 'https://github.com/beststarli/water-condition-v2',
        tags: ['opensource', 'large', 'product', 'favorite'],
        type: 'web',
    },
    {
        title: 'AI创作者辅助生产与分发平台',
        description: '字节跳动2026工程训练营前端方向今日头条部门项目',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/AI创作者中心.png',
        website: 'https://www.startiao.cn',
        source: 'https://github.com/beststarli/bytedance-train',
        tags: ['opensource', 'product', 'design', 'large', 'personal', 'favorite'],
        type: 'web',
    },
    {
        title: '李嘉星的个人AI Agent',
        description: '基于Next.js与Vercel AI SDK构建的Agent开发架构探索Demo',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/blog/tech/agent/cover.png',
        website: 'https://www.agentstar.online/',
        source: 'https://github.com/beststarli/beststar-ai-agent',
        tags: ['opensource', 'personal', 'favorite'],
        type: 'app',
    },
    {
        title: 'React项目脚手架',
        description: '封装了TailwindCSS, shadcn/ui, Vite, TypeScript的开箱即用React项目脚手架',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/scaffold.png',
        website: 'https://react-scaffold-orcin.vercel.app/',
        source: 'https://github.com/beststarli/react-scaffold',
        tags: ['opensource', 'personal', 'favorite'],
        type: 'app',
    },
    {
        title: 'AutoWater洪水管网可视化演示系统',
        description: '结合洪水演进、三维地图瓦片、管道管网的可视化演示系统',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/autowater.png',
        website: 'https://github.com/beststarli/AutoWaterNeo',
        source: 'https://github.com/beststarli/AutoWaterNeo',
        tags: ['opensource', 'design'],
        type: 'app',
    },
    {
        title: 'Verdandi描述性文本文件生成器',
        description: '为信息资源树Yggdrail服务的Schema和Component描述JSON文件生成器',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/verdandi.png',
        website: 'https://github.com/beststarli/verdandi',
        source: 'https://github.com/beststarli/verdandi',
        tags: ['opensource', 'personal'],
        type: 'app',
    },
    {
        title: 'OpenGMS介绍页',
        description: '基于React和TailwindCSS搭建的前端技术栈练习Demo',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/ogmsintro.png',
        website: 'https://ogms-intro.vercel.app/',
        source: 'https://github.com/beststarli/ogms-intro',
        tags: ['opensource', 'personal', 'design'],
        type: 'personal',
    },
    {
        title: '个人留言板',
        description: '基于Vue和TailwindCSS搭建的留言板,学习从前端到后端再到部署全流程',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/liuyan.png',
        website: 'https://github.com/beststarli/comments-vue',
        source: 'https://github.com/beststarli/comments-vue',
        tags: ['opensource', 'personal', 'design'],
        type: 'personal',
    },
    {
        title: '天气查询Agent',
        description: '基于自编写的ReAct最小可实现架构构建的天气查询Agent',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/weather.png',
        website: 'https://github.com/beststarli/weather-agent',
        source: 'https://github.com/beststarli/weather-agent',
        tags: ['opensource', 'personal'],
        type: 'personal',
    },
    {
        title: 'React手撕Demo',
        description: '针对常见的React手撕题的练习Demo，包括组件效果展示与源码',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/reactdemo.png',
        website: 'https://react-demo-phi-beryl.vercel.app/',
        source: 'https://github.com/beststarli/react-demo',
        tags: ['opensource', 'personal', 'design', 'favorite'],
        type: 'personal',
    },
    {
        title: 'Webpack原理与操作Demo',
        description: '针对Webpack原理与操作练习的Demo',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/webpackdemo.png',
        website: 'https://webpack-demo-omega.vercel.app/',
        source: 'https://github.com/beststarli/webpack-demo',
        tags: ['opensource', 'personal', 'design', 'favorite'],
        type: 'personal',
    },
    {
        title: 'React原理全景',
        description: '从一次setState出发理解React的底层原理',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/react教程.png',
        website: 'https://react-internals-guide.vercel.app/01-foundations/intro.html',
        source: 'https://github.com/beststarli/react-internals-guide',
        tags: ['opensource', 'personal', 'design', 'favorite'],
        type: 'personal',
    },
    {
        title: '双token无感刷新demo',
        description: '基于React、Express、PostgreSQL实现的双token无感刷新验证Demo',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/doubleToken.png',
        website: 'https://github.com/beststarli/double-token-demo',
        source: 'https://github.com/beststarli/double-token-demo',
        tags: ['opensource', 'personal', 'design', 'favorite'],
        type: 'personal',
    },
    {
        title: '携程前端训练营作业',
        description: '携程集团第五期前端训练营大师课课后作业',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/projects/trip.png',
        website: 'https://github.com/beststarli/trip-master',
        source: 'https://github.com/beststarli/trip-master',
        tags: ['opensource', 'personal', 'favorite'],
        type: 'personal',
    },
    {
        title: '嘉星的博客',
        description: '我的个人博客网站（即本站）',
        preview: 'https://blog-1385521233.cos.ap-guangzhou.myqcloud.com/blog/tech/blog/myblog.png',
        website: 'https://www.beststarli.cn/',
        source: 'https://github.com/beststarli/beststar-blog',
        tags: ['opensource', 'personal', 'design', 'favorite'],
        type: 'app',
    },
]

export const groupByProjects = projects.reduce(
    (group, project) => {
        const { type } = project
        group[type] = group[type] ?? []
        group[type].push(project)
        return group
    },
    {} as Record<ProjectType, Project[]>,
)
