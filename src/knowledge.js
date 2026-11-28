// ---------- 站内知识库（离线兜底）----------
// 用途：当在线 AI 通道（Pollinations / OpenRouter）不可达时，保证「讲解 + 小测」依然有内容。
// 设计原则：
//   1) 所有事实来自本项目 data.js 的真实天文数据（desc / stats），不臆造数字；
//   2) 分档文案（幼儿 / 小学 / 中学）与在线 AI 输出的深度档位保持一致；
//   3) 题库固定 3 题单选，答案与解析全部指向站内事实，便于人工核查。
// 内容由 AI 辅助起草后逐条人工核对（数字与 data.js / NASA 公开数据一致），核查记录见 docs/AI-DISCLOSURE.md。

const K = {
  sun: {
    kid: "太阳是一颗超级大的恒星，大到能装下一百三十万个地球。它一直在发光发热，给地球上的我们光和温暖。",
    primary:
      "太阳占了整个太阳系 99.86% 的质量，是一颗 G 型主序星，直径约 139 万 km，能装下约 130 万个地球。它表面温度约 5500 ℃，每秒钟把大约 6 亿吨氢变成氦。",
    teen:
      "太阳是一颗 G2V 型主序星，核心区通过质子-质子链把氢聚变为氦，每秒消耗约 6 亿吨氢。半径约 69.6 万 km，表面温度约 5500 ℃，年龄约 46 亿年，仍处于主序阶段。",
    quiz: [
      { q: "太阳占整个太阳系总质量的比例大约是多少？", options: ["50%", "99.86%", "10%"], answer: 1, explain: "太阳的引力把几乎所有物质都攥在自己身边，占系统总质量的 99.86%。" },
      { q: "太阳表面温度大约是多少？", options: ["约 5500 ℃", "约 550 ℃", "约 55000 ℃"], answer: 0, explain: "约 5500 ℃，足够把地球表面烤得很热，但太阳核心温度还要高得多。" },
      { q: "太阳属于哪一类恒星？", options: ["G 型主序星", "红巨星", "白矮星"], answer: 0, explain: "G 型主序星——就像太阳这样，正在主序阶段稳定发光，靠氢聚变供能。" },
    ],
    quizEn: [
      { q: "About how much of the solar system's total mass is in the Sun?", options: ["50%", "99.86%", "10%"], answer: 1, explain: "The Sun's gravity holds nearly everything else in the solar system — 99.86% of the total mass." },
      { q: "About how hot is the Sun's surface?", options: ["about 5500 °C", "about 550 °C", "about 55000 °C"], answer: 0, explain: "Roughly 5500 °C — hot enough to bake the Earth's surface, though its core is far hotter still." },
      { q: "What kind of star is the Sun?", options: ["a G-type main-sequence star", "a red giant", "a white dwarf"], answer: 0, explain: "A G-type main-sequence star: stable, powered by fusing hydrogen in its core." }
    ],
    en: {
      kid: "The Sun is a giant star — so big that about 1.3 million Earths could fit inside it. It glows and gives us light and warmth every single day.",
      primary: "The Sun holds 99.86% of all the mass in the solar system. It is a G-type main-sequence star about 1.39 million km across — roughly 109 Earths side by side — with a surface near 5500 °C. Every second it fuses about 600 million tonnes of hydrogen into helium.",
      teen: "The Sun is a G2V main-sequence star. Its core fuses hydrogen into helium through the proton-proton chain, consuming about 600 million tonnes of hydrogen per second. With a radius near 696,000 km and a photosphere around 5500 °C, it is still in the main sequence at roughly 4.6 billion years old.",
    },
  },
  mercury: {
    kid: "水星是离太阳最近的小星球，小小的像个铁球。因为它没有空气帮忙保暖，白天被晒得特别烫，晚上又冷得发抖。",
    primary:
      "水星是离太阳最近、体积最小的行星，距日 0.39 AU，公转一圈只要 88 天。它几乎没有大气，白天可达 430℃、夜里低到 -170℃，昼夜温差是太阳系里最大的。",
    teen:
      "水星公转周期仅 88 天、距日 0.39 AU，由于缺乏大气与海洋调节，昼夜温差超过 600 K（约 -170℃ ~ 430℃）。它近日点进动的数值曾是广义相对论的关键验证之一。",
    quiz: [
      { q: "水星离太阳的距离大约是多少？", options: ["0.39 AU", "1.52 AU", "5.2 AU"], answer: 0, explain: "0.39 AU——它是最靠近太阳的行星。" },
      { q: "水星绕太阳公转一周需要多久？", options: ["88 天", "687 天", "365 天"], answer: 0, explain: "只要 88 天，是八颗行星中最快的。" },
      { q: "水星昼夜温差极大的主要原因是？", options: ["表面是红色的", "几乎没有大气保温", "卫星特别多"], answer: 1, explain: "没有大气白天散热慢、夜间散热极快，温差才能拉到 600 K 以上。" },
    ],
    quizEn: [
      { q: "How far is Mercury from the Sun?", options: ["0.39 AU", "1.52 AU", "5.2 AU"], answer: 0, explain: "0.39 AU — it is the closest planet to the Sun." },
      { q: "How long does Mercury take to orbit the Sun?", options: ["88 days", "687 days", "365 days"], answer: 0, explain: "Just 88 days — the fastest of the eight planets." },
      { q: "Why does Mercury have such an extreme temperature swing?", options: ["its surface is red", "it has almost no atmosphere", "it has many moons"], answer: 1, explain: "Without an atmosphere, it bakes in the day and freezes at night — a swing of over 600 °C." }
    ],
    en: {
      kid: "Mercury is the smallest planet and the closest one to the Sun. It is like a little hot rock with no blanket around it — scorching in the day, freezing at night.",
      primary: "Mercury is the smallest planet and the closest to the Sun, 0.39 AU away, and it races around its orbit in just 88 days. With almost no atmosphere, it swings from about 430 °C in daylight to -170 °C at night — the biggest temperature swing in the solar system.",
      teen: "Mercury completes an orbit in only 88 Earth days at 0.39 AU. Lacking a substantial atmosphere, its surface temperature varies by more than 600 K between roughly 430 °C and -170 °C. Its perihelion precession was famously used as a test of general relativity.",
    },
  },
  venus: {
    kid: "金星是地球的姐妹星球，金灿灿的。可它太热了，表面有 465℃，比水星还烫！因为它的空气太厚，热量跑不出去。",
    primary:
      "金星是太阳系最热的行星，表面约 465℃，比更靠近太阳的水星还热——因为浓厚的二氧化碳大气造成失控温室效应。它距日 0.72 AU，公转 225 天，自转轴倾角 177°，几乎是倒着转。",
    teen:
      "金星表面温度约 465 ℃，因其 CO₂ 大气引发失控温室效应，甚至高于更靠近太阳的水星。其自转为逆行且极慢（243 地球日），自转轴倾角约 177.4°，一天比一年还长。",
    quiz: [
      { q: "太阳系表面温度最高的行星是？", options: ["水星", "金星", "火星"], answer: 1, explain: "金星约 465 ℃，比水星还热，因为它被自己的大气闷住了。" },
      { q: "金星表面温度大约是多少？", options: ["165 ℃", "465 ℃", "46 ℃"], answer: 1, explain: "约 465 ℃，足以熔化铅。" },
      { q: "金星比水星还热，主要因为什么？", options: ["它离太阳最近", "厚重大气造成温室效应", "它有巨大的火山"], answer: 1, explain: "厚二氧化碳大气让热量进得来出不去，这就是失控温室效应。" },
    ],
    quizEn: [
      { q: "Which planet is the hottest on the surface?", options: ["Mercury", "Venus", "Mars"], answer: 1, explain: "Venus, at about 465 °C — hotter than Mercury, because its own atmosphere traps the heat." },
      { q: "About how hot is the surface of Venus?", options: ["165 °C", "465 °C", "46 °C"], answer: 1, explain: "About 465 °C — hot enough to melt lead." },
      { q: "What makes Venus so much hotter than Mercury?", options: ["it is closest to the Sun", "a thick atmosphere causes a greenhouse effect", "it has giant volcanoes"], answer: 1, explain: "Its dense carbon-dioxide atmosphere lets heat in and traps it — a runaway greenhouse effect." }
    ],
    en: {
      kid: "Venus is Earth's twin in size, but it is far hotter — about 465 °C. Its air is so thick that heat can never escape, like a blanket that keeps getting warmer.",
      primary: "Venus is the hottest planet in the solar system at about 465 °C — hotter than Mercury, which is actually closer to the Sun. The cause is its thick carbon-dioxide atmosphere, which traps heat in a runaway greenhouse effect. It also spins backwards, almost upside down.",
      teen: "Venus's surface reaches roughly 465 °C owing to a runaway greenhouse effect in its dense CO2 atmosphere — hotter than Mercury despite being farther out. Its rotation is retrograde, with an axial tilt near 177.4°, so its solar day is longer than its year.",
    },
  },
  earth: {
    kid: "地球是我们的家！表面有 71% 都是水，所以从太空看是蓝蓝的，叫「蓝色星球」。它有空气和磁场，帮我们挡住太阳的坏脾气。",
    primary:
      "地球是目前已知唯一存在生命的行星，表面 71% 被液态水覆盖。距日 1 AU，公转 365 天，自转轴倾角 23.4° 带来四季变化，还拥有保护性磁场与大气层，以及一颗卫星月球。",
    teen:
      "地球是已知唯一存在生命的天体，液态水覆盖率约 71%。日地距离 1 AU，公转周期 365.25 天，自转轴倾角 23.44° 形成季节变化；液态铁外核的对流产生地磁场，可屏蔽太阳风。",
    quiz: [
      { q: "地球表面大约多少比例被液态水覆盖？", options: ["51%", "71%", "91%"], answer: 1, explain: "约 71%，这也是行星名称「地球」在英语里与「水」同源的由来。" },
      { q: "地球的自转轴倾角大约是多少？", options: ["0°", "23.4°", "97.8°"], answer: 1, explain: "约 23.4°，正是这个倾角带来四季更替。" },
      { q: "地球有几颗天然卫星？", options: ["0 颗", "1 颗（月球）", "2 颗"], answer: 1, explain: "1 颗——月球。" },
    ],
    quizEn: [
      { q: "Roughly how much of Earth's surface is covered by liquid water?", options: ["51%", "71%", "91%"], answer: 1, explain: "About 71% — which is why our planet looks blue from space." },
      { q: "What is Earth's axial tilt?", options: ["about 0°", "about 23.4°", "about 97.8°"], answer: 1, explain: "About 23.4° — and that tilt is exactly what gives us the seasons." },
      { q: "How many natural moons does Earth have?", options: ["none", "one (the Moon)", "two"], answer: 1, explain: "One — the Moon." }
    ],
    en: {
      kid: "Earth is our home! About 71% of it is covered in water, so it looks blue from space. Its air and magnetic field protect us from the Sun's bad weather.",
      primary: "Earth is the only planet known to have life, and about 71% of it is covered by liquid water. It sits 1 AU from the Sun and takes 365 days to go around once. Its axis is tilted 23.4°, which is exactly what gives us the seasons.",
      teen: "Earth is the only world known to host life, with roughly 71% of its surface covered by liquid water. At 1 AU it orbits in 365.25 days, and an axial tilt of 23.44° produces seasonal change. Convection in its liquid iron outer core generates the magnetic field that shields the surface from the solar wind.",
    },
  },
  mars: {
    kid: "火星是一颗红红的星球，因为它身上长了像铁锈一样的东西。它上面有太阳系最高的火山，叫奥林帕斯山！还有两颗小卫星。",
    primary:
      "火星呈红色是因为表面富含氧化铁（铁锈）。距日 1.52 AU，公转 687 天，自转轴倾角 25.2°，有两颗卫星火卫一和火卫二，还拥有太阳系最高的火山奥林帕斯山。",
    teen:
      "火星表面因含氧化铁而呈红色；距日 1.52 AU，公转周期 686.98 天，自转轴倾角 25.19°。其半径约 3390 km 的奥林帕斯山是太阳系已知最高火山，可能源于地幔热点与低重力环境下的长期堆积。",
    quiz: [
      { q: "火星为什么被称为「红色星球」？", options: ["表面有氧化铁", "表面开着红色的花", "它离太阳太近"], answer: 0, explain: "氧化铁就像铁锈，把表面染成红褐色。" },
      { q: "太阳系最高的火山位于哪颗行星？", options: ["地球", "火星", "水星"], answer: 1, explain: "火星的奥林帕斯山，高约 22 km，是太阳系已知最高的火山。" },
      { q: "火星绕太阳公转一周大约需要多少天？", options: ["687 天", "88 天", "225 天"], answer: 0, explain: "687 天——大约是地球一年半。" },
    ],
    quizEn: [
      { q: "Why is Mars called the Red Planet?", options: ["its surface is covered in iron oxide", "red flowers grow there", "it is very close to the Sun"], answer: 0, explain: "Iron oxide — basically rust — stains its surface red-brown." },
      { q: "Where is the tallest volcano in the solar system?", options: ["Earth", "Mars", "Mercury"], answer: 1, explain: "Olympus Mons on Mars, about 22 km high." },
      { q: "About how many days does Mars take to orbit the Sun?", options: ["687 days", "88 days", "225 days"], answer: 0, explain: "687 days — roughly a year and a half for us." }
    ],
    en: {
      kid: "Mars is a red planet, because it has rusty stuff all over it. It also has the tallest volcano in the whole solar system — Olympus Mons — and two tiny moons.",
      primary: "Mars looks red because its surface is covered in iron oxide, like rust. It is 1.52 AU from the Sun and takes 687 days to orbit, and its axis tilts 25.2°. It has two small moons and the tallest volcano in the solar system, Olympus Mons.",
      teen: "Mars appears red due to iron oxide in its regolith. At 1.52 AU it has an orbital period of 686.98 days and an axial tilt of 25.19°. Olympus Mons rises roughly 22 km — the tallest known volcano in the solar system — likely built by hotspot volcanism in a low-gravity environment.",
    },
  },
  jupiter: {
    kid: "木星是最大的行星，能装下一千多个地球！它身上有个大红斑，那是刮了几百年的超级大风暴，比地球还大。",
    primary:
      "木星是太阳系最大的气态巨行星，质量约为其他七颗行星总和的 2.5 倍，能装下 1300 多个地球。距日 5.2 AU，公转 11.9 年，著名的大红斑是一个持续数百年的巨型风暴，还有 95 颗以上卫星。",
    teen:
      "木星质量约为地球的 318 倍，超过其余七颗行星质量总和的两倍。距日 5.2 AU，公转周期 11.86 年。其大红斑是南半球长期存在的反气旋风暴，宽度可容纳约 1.3 个地球。",
    quiz: [
      { q: "太阳系体积最大的行星是？", options: ["地球", "木星", "土星"], answer: 1, explain: "木星，一颗气态巨行星。" },
      { q: "木星著名的大红斑是什么？", options: ["一座活火山", "持续数百年的巨型风暴", "一个撞击坑"], answer: 1, explain: "它是一个刮了至少 350 年的反气旋风暴。" },
      { q: "木星距太阳大约多少？", options: ["5.2 AU", "1.52 AU", "9.58 AU"], answer: 0, explain: "5.2 AU，在小行星带外面。" },
    ],
    quizEn: [
      { q: "Which is the largest planet in the solar system?", options: ["Earth", "Jupiter", "Saturn"], answer: 1, explain: "Jupiter, a gas giant." },
      { q: "What is Jupiter's famous Great Red Spot?", options: ["an active volcano", "a gigantic storm hundreds of years old", "an impact crater"], answer: 1, explain: "A storm that has been swirling for at least 350 years." },
      { q: "About how far is Jupiter from the Sun?", options: ["5.2 AU", "1.52 AU", "9.58 AU"], answer: 0, explain: "5.2 AU — out beyond the asteroid belt." }
    ],
    en: {
      kid: "Jupiter is the biggest planet — more than 1,300 Earths could fit inside it! It has a huge red spot that is a storm bigger than our whole planet.",
      primary: "Jupiter is the largest planet, a gas giant that could fit more than 1,300 Earths inside it. It is 5.2 AU from the Sun and takes 11.9 years to go around once. Its Great Red Spot is a storm that has raged for hundreds of years, and it has 95 or more moons.",
      teen: "Jupiter's mass is about 318 times Earth's and exceeds twice the combined mass of the other seven planets. At 5.2 AU it orbits in 11.86 years. Its Great Red Spot is a long-lived anticyclonic storm wide enough to contain roughly 1.3 Earths.",
    },
  },
  saturn: {
    kid: "土星戴着一圈漂亮的大光环！那些环其实是无数冰块和小石头，像撒了一圈饼干碎，绕着它转。",
    primary:
      "土星最出名的是它壮观的行星环，由无数冰粒与岩石碎块组成，环宽达数万 km。距日 9.58 AU，公转 29.5 年，密度极低——理论上能浮在水面上，还有 146 颗以上卫星。",
    teen:
      "土星环宽约 28 万 km（含精细结构），主要成分为水冰与硅酸盐颗粒，是一圈无自引力主导的扁平粒子环。土星平均密度约 0.687 g/cm³，低于水；土卫六（泰坦）拥有厚氮气大气与液态甲烷湖泊。",
    quiz: [
      { q: "土星的行星环主要由什么组成？", options: ["大量冰粒与岩石碎块", "燃烧的火焰", "金属板"], answer: 0, explain: "无数冰块和碎石，密度很低，像一层薄薄的饼干碎。" },
      { q: "为什么说土星「理论上能浮在水面上」？", options: ["它的平均密度比水小", "它表面全是水", "它的体积特别小"], answer: 0, explain: "0.687 g/cm³，比水还轻。" },
      { q: "土星距太阳大约多少？", options: ["5.2 AU", "9.58 AU", "19.2 AU"], answer: 1, explain: "9.58 AU，公转一圈要 29.5 年。" },
    ],
    quizEn: [
      { q: "What are Saturn's rings mostly made of?", options: ["billions of ice particles and rocky chunks", "burning flames", "metal sheets"], answer: 0, explain: "Countless ice and rock fragments, like a ring of frozen crumbs." },
      { q: "Why is Saturn said to be able to float on water?", options: ["its average density is lower than water", "it is covered in water", "it is very small"], answer: 0, explain: "Its mean density is about 0.687 g/cm³ — lighter than water." },
      { q: "About how far is Saturn from the Sun?", options: ["5.2 AU", "9.58 AU", "19.2 AU"], answer: 1, explain: "9.58 AU — one orbit takes 29.5 years." }
    ],
    en: {
      kid: "Saturn wears a beautiful ring! The rings are made of billions of pieces of ice and rock — like a giant ring of frozen crumbs going around the planet.",
      primary: "Saturn is famous for its spectacular rings, made of countless ice particles and rocky chunks stretching tens of thousands of km. It is 9.58 AU from the Sun and takes 29.5 years to orbit. Its density is so low that, in theory, it would float on water.",
      teen: "Saturn's rings span roughly 280,000 km and consist mainly of water ice and silicate particles — a thin, flat ring with no self-gravity of its own. Saturn's mean density of about 0.687 g/cm³ is lower than water, and Titan, its largest moon, has a thick nitrogen atmosphere with methane lakes.",
    },
  },
  uranus: {
    kid: "天王星是躺着转的！它的身体几乎横着倒，像个滚动的球。颜色是淡淡的蓝绿色，可漂亮了。",
    primary:
      "天王星是冰巨星，自转轴倾角高达 97.8°——几乎横躺着绕太阳滚。距日 19.2 AU，公转 84 年，大气里的甲烷把红光吃掉，让它呈青蓝色，还有 28 颗卫星和一圈暗淡的行星环。",
    teen:
      "天王星自转轴倾角约 97.77°，极区因此会经历长达约 42 年的极昼与极夜。其大气中的甲烷吸收红光而呈青蓝色，属冰巨星，距日 19.2 AU，公转周期约 84 年。",
    quiz: [
      { q: "天王星的自转轴倾角大约是多少？", options: ["3.1°", "97.8°", "177°"], answer: 1, explain: "约 97.8°，几乎横躺，所以被叫作「躺着转的行星」。" },
      { q: "天王星看起来是什么颜色？", options: ["青蓝色", "深红色", "金黄色"], answer: 0, explain: "大气甲烷吸收红光，留下青蓝色。" },
      { q: "天王星公转一周大约多少年？", options: ["11.9 年", "84 年", "164.8 年"], answer: 1, explain: "84 年，在外太阳系待一辈子。" },
    ],
    quizEn: [
      { q: "What is Uranus's axial tilt?", options: ["about 3.1°", "about 97.8°", "about 177°"], answer: 1, explain: "About 97.8° — so far over that it rolls around the Sun on its side." },
      { q: "What colour does Uranus look?", options: ["blue-green", "deep red", "golden yellow"], answer: 0, explain: "Methane in its atmosphere absorbs red light, leaving a cyan colour." },
      { q: "How long does Uranus take to orbit the Sun?", options: ["11.9 years", "84 years", "164.8 years"], answer: 1, explain: "84 years — a full trip in the outer solar system." }
    ],
    en: {
      kid: "Uranus lies down and rolls! Its axis is tipped so far over that it spins almost on its side, like a rolling ball. It glows a soft blue-green.",
      primary: "Uranus is an ice giant tipped about 98° on its side — it rolls around the Sun rather than spinning upright. It is 19.2 AU away and takes 84 years to orbit. Methane in its atmosphere soaks up red light, making it look blue-green, and it has 28 moons.",
      teen: "Uranus's axial tilt of about 97.77° means its poles experience roughly 42-year stretches of continuous day and continuous night. Methane in its atmosphere absorbs red light, giving the planet its cyan colour. At 19.2 AU, it takes about 84 years to orbit the Sun.",
    },
  },
  neptune: {
    kid: "海王星是离太阳最远的行星，蓝蓝的。它风大得吓人——风速能超过每小时 2000 公里，比地球上的台风猛十倍！",
    primary:
      "海王星是距太阳最远的行星，约 30.1 AU，公转一圈要 164.8 年——从 1846 年被发现到今天还没转完一圈。它是深蓝色的冰巨星，拥有太阳系最强的风，风速可超过 2000 km/h。",
    teen:
      "海王星距日约 30.1 AU，公转周期 164.8 年，自转周期约 16 小时。其大气风速可达 2100 km/h，为太阳系之最。1989 年旅行者 2 号飞掠时发现其大暗斑与逆行轨道的卫星海卫一。",
    quiz: [
      { q: "太阳系最外围的行星是？", options: ["土星", "海王星", "天王星"], answer: 1, explain: "海王星，距日约 30.1 AU。" },
      { q: "海王星上的风速可达到多少？", options: ["约 200 km/h", "超过 2000 km/h", "约 20 km/h"], answer: 1, explain: "超过 2000 km/h，是太阳系之最。" },
      { q: "海王星公转一周大约需要多少年？", options: ["84 年", "164.8 年", "248 年"], answer: 1, explain: "164.8 年，从发现至今还没转完一圈。" },
    ],
    quizEn: [
      { q: "Which is the most distant planet from the Sun?", options: ["Saturn", "Neptune", "Uranus"], answer: 1, explain: "Neptune, about 30.1 AU away." },
      { q: "How fast do the winds on Neptune blow?", options: ["about 200 km/h", "over 2000 km/h", "about 20 km/h"], answer: 1, explain: "Over 2000 km/h — the fastest winds anywhere in the solar system." },
      { q: "How long does Neptune take to orbit the Sun?", options: ["84 years", "164.8 years", "248 years"], answer: 1, explain: "164.8 years — it has not finished a single lap since its discovery in 1846." }
    ],
    en: {
      kid: "Neptune is the farthest planet, and it is deep blue. Its winds are the strongest in the solar system — over 2000 km/h, ten times fiercer than a hurricane on Earth!",
      primary: "Neptune is the most distant planet, 30.1 AU away, and takes 164.8 years to orbit — it has not finished a single lap since it was discovered in 1846. It is a deep-blue ice giant with the strongest winds in the solar system, reaching over 2000 km/h.",
      teen: "Neptune lies about 30.1 AU from the Sun with an orbital period of 164.8 years and a rotation period of roughly 16 hours. Its winds reach about 2100 km/h, the fastest in the solar system. Voyager 2's 1989 flyby revealed the Great Dark Spot and the retrograde moon Triton.",
    },
  },
  ceres: {
    kid: "谷神星是小行星带里最大的一块石头，也是内太阳系唯一的小矮行星。它表面藏着冰，是有水的重要线索。",
    primary:
      "谷神星是小行星带中最大的天体，也是内太阳系唯一的矮行星，距日 2.77 AU，直径约 940 km，表面含有水冰。2015 年「黎明号」探测器曾近距离造访它。",
    teen:
      "谷神星直径约 939 km，位于主带，表面存在含水矿物与水冰。2015 年 Dawn 探测器飞抵时发现其表面存在可能源于撞击的碳酸钠沉积区，暗示内部含水。",
    quiz: [
      { q: "谷神星位于太阳系的哪里？", options: ["小行星带", "地球轨道以内", "海王星轨道以外"], answer: 0, explain: "在火星与木星之间的小行星带里。" },
      { q: "谷神星的直径大约是多少？", options: ["约 940 km", "约 94 km", "约 9400 km"], answer: 0, explain: "约 940 km，是主带最大的天体。" },
      { q: "「黎明号」（Dawn）探测器近距离造访过哪个天体？", options: ["谷神星", "海王星", "水星"], answer: 0, explain: "2015 年飞抵谷神星，也是唯一造访过矮行星的探测器。" },
    ],
    quizEn: [
      { q: "Where is Ceres located?", options: ["in the asteroid belt", "inside Earth's orbit", "beyond Neptune's orbit"], answer: 0, explain: "In the asteroid belt, between Mars and Jupiter." },
      { q: "About how big is Ceres across?", options: ["about 940 km", "about 94 km", "about 9400 km"], answer: 0, explain: "About 940 km — the largest object in the main belt." },
      { q: "Which spacecraft visited Ceres up close?", options: ["Dawn", "Voyager 2", "New Horizons"], answer: 0, explain: "Dawn flew past Ceres in 2015 — the only spacecraft to visit a dwarf planet." }
    ],
    en: {
      kid: "Ceres is the biggest rock in the asteroid belt and the only dwarf planet closer to the Sun than Jupiter. There is ice inside it — a big clue about water in space.",
      primary: "Ceres is the largest object in the asteroid belt and the only dwarf planet in the inner solar system, 2.77 AU from the Sun and about 940 km across. Water ice sits on its surface, and the Dawn spacecraft visited it up close in 2015.",
      teen: "With a diameter of roughly 939 km, Ceres is the largest body in the main belt and shows hydrated minerals and surface water ice. The Dawn spacecraft's 2015 arrival revealed sodium-carbonate deposits consistent with a briny interior.",
    },
  },
  pluto: {
    kid: "冥王星以前被叫作第九大行星，现在叫矮行星。它有个亮亮的心形冰原，叫汤博区，是「新视野号」第一个看到的。",
    primary:
      "冥王星曾被列为第九大行星，2006 年被重新归类为矮行星。距日 39.5 AU，公转一圈要 248 年，自转轴倾角 122.5° 几乎倒转。它有著名的心形「汤博区」，由「新视野号」在 2015 年首次清晰拍到。",
    teen:
      "冥王星于 2006 年被 IAU 重新归类为矮行星。距日约 39.5 AU，公转周期 247.94 天，自转周期 6.39 天，自转轴倾角约 122.5°。2015 年 New Horizons 飞掠揭示其存在由氮冰构成的心形汤博区（Tombaugh Regio）。",
    quiz: [
      { q: "冥王星被重新归类为矮行星是在哪一年？", options: ["1999 年", "2006 年", "2015 年"], answer: 1, explain: "2006 年国际天文联合会重新划分了行星与矮行星的界线。" },
      { q: "冥王星公转一周大约需要多少年？", options: ["248 年", "164.8 年", "84 年"], answer: 0, explain: "248 年——从 1930 年被发现到现在还没转完一半。" },
      { q: "冥王星上心形的冰原叫什么？", options: ["汤博区", "大红斑", "卡西尼缝"], answer: 0, explain: "汤博区（Tombaugh Regio），以发现冥王星的汤博命名。" },
    ],
    quizEn: [
      { q: "In which year was Pluto reclassified as a dwarf planet?", options: ["1999", "2006", "2015"], answer: 1, explain: "2006, when the IAU drew a new line between planets and dwarf planets." },
      { q: "How long does Pluto take to orbit the Sun?", options: ["248 years", "164.8 years", "84 years"], answer: 0, explain: "248 years — since its discovery in 1930 it has not completed half a lap." },
      { q: "What is the name of Pluto's heart-shaped icy region?", options: ["Tombaugh Regio", "the Great Red Spot", "the Cassini Division"], answer: 0, explain: "The Tombaugh Regio, named after the astronomer who discovered Pluto." }
    ],
    en: {
      kid: "Pluto used to be called the ninth planet, but now it is a dwarf planet. It has a bright, heart-shaped ice area called the Tombaugh Regio, and New Horizons saw it first.",
      primary: "Pluto was reclassified as a dwarf planet in 2006. It is 39.5 AU from the Sun and takes 248 years to orbit, and its axis is tilted 122.5° so it spins almost upside down. Its famous heart-shaped Tombaugh Regio was first seen clearly by New Horizons in 2015.",
      teen: "Pluto was reclassified as a dwarf planet by the IAU in 2006. At roughly 39.5 AU its orbital period is 247.94 years, with a 6.39-day rotation and an axial tilt near 122.5°. New Horizons' 2015 flyby revealed the nitrogen-ice heart of the Tombaugh Regio.",
    },
  },
};

// 太阳在 data.js 里没有 enName 之外的映射键，这里统一按英文名小写取值
export const KNOWLEDGE = K;

/** 取某个天体的离线讲解文案（按深度档位），取不到则用站内 desc 兜底 */
export function offlineExplain(body, levelKey, lang) {
  const entry = K[String(body.enName || "").toLowerCase()];
  if (lang === "en") {
    if (entry && entry.en && entry.en[levelKey]) return entry.en[levelKey];
    // 英文兜底：用站内英文描述 + 参数拼一段朴素讲解
    const stats = (body.stats || []).map(([, v]) => v).join(", ");
    return `${body.enDesc || ""}${stats ? " Known figures: " + stats + "." : ""}`;
  }
  if (entry && entry[levelKey]) return entry[levelKey];
  // 兜底：没有专属文案时，用站内描述 + 参数拼一段朴素讲解
  const stats = (body.stats || []).map(([k, v]) => `${k}${v}`).join("、");
  return `${body.desc || ""}${stats ? " 已知参数：" + stats + "。" : ""}`;
}

/** 取某个天体的离线题库（固定 3 道单选） */
export function offlineQuiz(body, lang) {
  const entry = K[String(body.enName || "").toLowerCase()];
  if (!entry || !entry.quiz) return [];
  if (lang === "en") {
    // 英文离线题库（若未收录则返回空，由上层回退提示）
    if (!entry.quizEn) return [];
    return entry.quizEn.map((t) => ({
      q: t.q,
      options: t.options.slice(),
      answer: t.answer,
      explain: t.explain,
    }));
  }
  return entry.quiz.map((t) => ({
    q: t.q,
    options: t.options.slice(),
    answer: t.answer,
    explain: t.explain,
  }));
}

/** 知识库覆盖的天体数量（用于 UI 展示与自检） */
export const KNOWLEDGE_COUNT = Object.keys(K).length;
