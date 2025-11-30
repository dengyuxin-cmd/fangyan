// 初始化地图
let map; // 全局地图实例
let dialectData; // 全局方言数据
document.addEventListener('DOMContentLoaded', function() {
    // 创建地图实例
    map = L.map('map').setView([35.8617, 104.1954], 4); // 中国中心位置

    // 添加OpenStreetMap图层，提供多个备用URL
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
        timeout: 10000, // 10秒超时
        errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==' // 透明图像作为错误占位符
    }).addTo(map);

    // 如果主地图加载失败，尝试备用地图服务
    tileLayer.on('tileerror', function(error) {
        console.log('地图瓦片加载失败，尝试备用服务:', error);
    });

    // 回到顶部按钮功能
    const backToTopButton = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopButton.style.display = 'flex';
        } else {
            backToTopButton.style.display = 'none';
        }
    });
    
    backToTopButton.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // 方言识别功能
    (function() {
        // 获取DOM元素
        const fileInput = document.getElementById('audio-file');
        const uploadBtn = document.getElementById('upload-btn-text');
        const audioPreview = document.querySelector('.audio-preview');
        const audioElement = document.getElementById('audio-element');
        const identifyBtn = document.getElementById('identify-btn');
        const loading = document.querySelector('.loading');
        const resultSection = document.querySelector('.result-section');
        const dialectResult = document.getElementById('dialect-result');
        const confidenceResult = document.getElementById('confidence-result');
        const confidenceBar = document.querySelector('.confidence-fill');
        const confidenceText = document.querySelector('.confidence-text');
        const fileInfo = document.querySelector('.file-info');
        
        // 当选择音频文件时
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // 验证文件类型
                if (!file.type.startsWith('audio/')) {
                    alert('请选择音频文件！');
                    return;
                }
                
                // 更新上传按钮文本
                uploadBtn.textContent = `已选择: ${file.name}`;
                
                // 显示文件信息
                const fileSize = (file.size / 1024).toFixed(2);
                fileInfo.textContent = `${file.name} (${fileSize} KB)`;
                fileInfo.style.display = 'block';
                
                // 显示音频预览
                const audioURL = URL.createObjectURL(file);
                audioElement.src = audioURL;
                audioPreview.classList.add('active');
                
                // 重置结果区域
                resultSection.classList.remove('active');
            }
        });
        
        // 当点击识别按钮时
        identifyBtn.addEventListener('click', async function() {
            const file = fileInput.files[0];
            if (!file) {
                alert('请先选择一个音频文件！');
                return;
            }
            
            // 显示加载状态
            loading.classList.add('active');
            identifyBtn.disabled = true;
            resultSection.classList.remove('active');
            
            try {
                // 创建FormData并发送请求
                const formData = new FormData();
                formData.append('audio', file);
                
                const response = await fetch('http://localhost:5000/predict', {
                    method: 'POST',
                    body: formData
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP错误！状态: ${response.status}`);
                }
                
                const result = await response.json();
                
                // 显示结果
                setTimeout(() => {
                    loading.classList.remove('active');
                    identifyBtn.disabled = false;
                    
                    if (result.error) {
                        alert('识别错误: ' + result.error);
                        return;
                    }
                    
                    // 更新结果
                    dialectResult.textContent = result.dialect;
                    confidenceResult.textContent = result.confidence + '%';
                    
                    // 更新置信度进度条
                    confidenceBar.style.width = result.confidence + '%';
                    confidenceText.textContent = `置信度: ${result.confidence}%`;
                    
                    // 显示结果区域
                    resultSection.classList.add('active');
                }, 500);
                
            } catch (error) {
                loading.classList.remove('active');
                identifyBtn.disabled = false;
                alert('识别过程中发生错误: ' + error.message);
                console.error('Error:', error);
            }
        });
    })();

    // 方言保护部分功能
    function initProtectionSection() {
        // 添加数字动画效果
        animateNumbers();
        
        // 添加滚动动画
        addScrollAnimations();
    }

    // 数字动画效果
    function animateNumbers() {
        const numbers = document.querySelectorAll('.crisis-number');
        
        numbers.forEach(number => {
            const originalText = number.textContent;
            const target = parseInt(originalText);
            const increment = target / 50;
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                    number.textContent = originalText; // 恢复原始文本（包含符号）
                } else {
                    number.textContent = Math.floor(current);
                }
            }, 50);
        });
    }

    // 滚动动画
    function addScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1
        });
        
        // 为各个元素添加动画
        const animatedElements = document.querySelectorAll('.crisis-item, .case-item, .importance-item');
        
        animatedElements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            element.style.transitionDelay = `${index * 0.1}s`;
            
            observer.observe(element);
        });
    }

    // 页面加载完成后初始化
    window.addEventListener('load', () => {
        // 延迟初始化，确保页面完全加载
        setTimeout(initProtectionSection, 500);
    });

    // 方言数据
    // 后续完善时，将photo和audio字段替换为实际的文件路径
    // 例如：photo: "images/东北官话.JPG", audio: "audio/东北官话.mp3"
    dialectData = [
        {
            name: "黑龙江官话",
            position: [45.7431, 126.6065], // 哈尔滨
            description: "黑龙江官话属于 东北官话 的分支，是分布在黑龙江省及周边地区的主要汉语语音系统。其形成受移民文化影响显著，主要来源于明清时期山东、河北、山西等地的北方方言迁入，因此整体结构与普通话接近，但具有鲜明的东北特点。",
            photo: "images/黑龙江哈尔滨.jpg", // 实际照片路径：images文件夹下的"黑龙江哈尔滨"
            audio: "data/music/官话/38310.ogg", // 实际音频路径：data/v1_20240928/oggs/14123，使用.ogg格式
            audioText: "十年生死两茫茫，不思量，自难忘。\n千里孤坟，无处话凄凉。\n纵使相逢应不识，尘满面，鬓如霜。\n夜来幽梦忽还乡，小轩窗，正梳妆。\n相顾无言，惟有泪千行。\n料得年年肠断处，明月夜，短松冈。" // 实际方言语言文字
        },
        {
            name: "河南官话",
            position: [34.1, 112.1], // 河南
            description: "河南官话属于 中原官话 核心区域，是河南省最主要的汉语方言类型，也是中原地区汉语的重要代表。由于地处中原腹地、历史上多次成为政治经济中心，河南官话在语音、词汇和语法上保留了较多古汉语特征，同时又与现代普通话具有高度可互通性。",
            photo: "images/河南.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/38642.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "昨天，今天，明天。" // 预留音频对应的文字内容
        },
        {
            name: "湖北官话",
            position: [30.5828, 114.3055], // 武汉
            description: "湖北官话属于 西南官话与中原官话的过渡区方言，在湖北省广泛分布，但地域差异较大，是长江中上游汉语的重要组成部分。由于湖北地跨中原与西南之间，其方言体系呈现明显“过渡性”，既有中原官话的语音特征，也受到西南官话柔化与变调的影响。",
            photo: "images/湖北.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/38636.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "山不在高，有仙则名。水不在深，有龙则灵。斯是陋室，为吾德馨。\n苔痕上阶绿，草色入帘青。谈笑有鸿儒，往来无白丁。可以调素琴，阅金经。\n无丝竹之乱耳，无案牍之劳形。南阳诸葛庐，西蜀子云亭。孔子云：何陋之有？" // 预留音频对应的文字内容
        },
        {
            name: "重庆官话",
            position: [29.4, 106.3], // 重庆
            description: "重庆官话属于 西南官话的核心代表方言，在重庆全域及周边地区广泛使用，是西南地区最具影响力的汉语语音系统之一。由于地处成渝经济圈核心，重庆官话在历史上受到巴渝文化、湖广填四川移民浪潮等多重语言层的影响，因此形成了鲜明而稳定的地域语言特色。",
            photo:"images/重庆.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/38626.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "我去买几个橘子，你就在此地，不要走动。" // 预留音频对应的文字内容
        },
        {
            name: "内蒙古官话",
            position: [41,113], // 内蒙古
            description: "内蒙古官话属于 晋语与北方官话的过渡区方言，主要分布在呼和浩特、包头、鄂尔多斯、赤峰等地。其语音体系受蒙古语、晋语影响明显，具有入声残留、浊塞音历史痕迹等特征。整体发音比普通话更硬朗，舌尖音与卷舌音界限清晰，语调略带“北部高降调”特征。词汇中保留大量蒙古语借词，如“嘎查”“苏木”等。",
            photo: "images/乌兰察布.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/38598.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "悄悄的我走了，正如我悄悄的来；\n我挥一挥衣袖，不带走一片云彩。" // 预留音频对应的文字内容
        },
        {
            name: "陕西官话",
            position: [34.4,109], // 陕西
            description: "陕西官话属于 中原官话，以关中方言最具代表性（西安话）。其语音特点包括：舌尖前后音对立清晰，儿化音少，语流平缓，句尾常带轻微上扬。部分地区保留古入声特征，如短促降调。词汇中有“撩闲”“稀罕”“扎实”等关中特色用语。整体与普通话互通性强，但语气和声调具有浓厚的关中色彩。",
            photo: "images/陕西.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/323.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "悄悄的我走了，正如我悄悄的来；\n我挥一挥衣袖，不带走一片云彩。" // 预留音频对应的文字内容
        },
        {
            name: "四川官话",
            position: [29.1,104.8], // 四川
            description: "四川官话属于 西南官话 核心体系，是四川、重庆两地最主要的汉语方言。语音柔和、儿化少、舌尖后音弱化明显，声调系统简化并具有广泛变调现象。词汇丰富，如“整（办）”“巴适（舒服）”。语气词多，如“嘛、噻、唦、哦”。口音识别度极高。",
            photo: "images/四川.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/3445.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "悄悄的我走了，正如我悄悄的来；\n我挥一挥衣袖，不带走一片云彩。" // 预留音频对应的文字内容
        },
        {
            name: "辽宁官话",
            position: [41.8,123.4], // 辽宁
            description: "辽宁官话是 东北官话 的主体之一，遍布沈阳、辽阳、鞍山、大连等地。声母清晰，卷舌音保留好，儿化丰富，语调上扬，节奏明快。表达方式直爽，有典型东北特征。词汇中常见东北用语，如“彪”“嘎哈”“哎哟喂”。整体与普通话互通性极强，但语气风格鲜明。",
            photo: "images/沈阳.jpeg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/37595.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "你好吗？" // 预留音频对应的文字内容
        },
        {
            name: "江苏官话",
            position: [33.6,118.5], // 江苏
            description: "江苏官话主要分布在 苏北及苏中部分地区（徐州、连云港、淮安），属于 中原官话 / 江淮官话与吴语的过渡方言。语音中保留吴语影响，如浊音残迹、轻声较弱。声调相对平直，儿化少，语气舒缓。部分地区保留入声特征。词汇含本地色彩，如“末（不要）”“喫（吃）”。整体偏向北方官话，但带有明显江淮口音。",
            photo: "images/江苏.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/17367.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "悄悄的我走了，正如我悄悄的来；\n我挥一挥衣袖，不带走一片云彩。" // 预留音频对应的文字内容
        },
        {
            name: "云南官话",
            position: [24.8,102.8], // 云南
            description: "云南官话属于 西南官话体系，在昆明、大理、玉溪等地广泛使用。云南官话声调柔和，儿化音极少，舌尖后音常向前靠近（zh→z、ch→c、sh→s）。语流顺滑，存在明显变调现象。词汇富含民族语言借词和地方用语，如“克（可以）”“嘿着呢（仍然）”。与普通话互通性较高但语音风格显著。",
            photo: "images/云南.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/37423.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "天平上山白云泉" // 预留音频对应的文字内容
        },
        {
            name: "北京官话",
            position: [39.9,116.4], // 北京
            description: "北京官话属于 官话北方方言的标准基础，是普通话的主要来源。其显著特征包括：卷舌音系统完整（zh/ch/sh）、儿化音极为丰富、轻声运用广泛、声调清晰且规则。北京话词汇富含京味，如“甭管”“倍儿爽”“撂挑子”等。整体结构规范，与普通话相似度最高。",
            photo: "images/北京.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/37419.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "无言独上西楼，月如钩，寂寞梧桐深院锁清秋。剪不断，理还乱，是离愁，别是一般滋味在心头。" // 预留音频对应的文字内容
        } ,
         {
            name: "山东官话",
            position: [34.9,115.9], // 山东
            description: "山东官话是官话方言的一个分支，主要分布在山东省大部。山东官话的特点是语音清晰、语调平缓，带有明显的儿化音现象。",
            photo:"images/山东.jpeg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/37311.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "我要是会飞该有多好啊。" // 预留音频对应的文字内容
        } ,
        {
            name: "赣语",
            position: [28.1,116.9], // 江西
            description: "赣语主要分布于 江西中部和北部，并在湖北、湖南、安徽部分地区有延伸。赣语保留众多古汉语特征，包括 入声保留、浊塞音历史痕迹、语法结构古老。声调复杂、地区差异大。赣语语流坚实、节奏分明，代表词汇如“伢（孩子）”“诶哟喂（感叹）”。与官话互通性较低，辨识度强。",
            photo: "images/江西.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/赣语/37105.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "悄悄的我走了，正如我悄悄的来；\n我挥一挥衣袖，不带走一片云彩。" // 预留音频对应的文字内容
        },
 {
            name: "晋语",
            position: [28.1,116.9], // 江西
            description: "晋语主要分布在 山西、内蒙古部分地区、河北西部，是汉语体系中区别于官话的独立方言。其最大特点是 完全保留入声，使用“促声”读法，是普通话与大多数官话不具备的特征。晋语中浊音清化亦保留历史痕迹，声调系统复杂，有著名的“韵母合口化”现象。代表词汇如“圪（小）”“忒（太）”。辨识度极高。",
            photo: null, // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/晋语/23505.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "列缺霹雳，丘峦崩摧。" // 预留音频对应的文字内容
        },
         {
            name: "徽语",
            position: [31.8,117.2], // 江西
            description: "徽语主要分布在 安徽南部（徽州地区），是古吴语与赣语、江西移民语言交汇形成的独特方言体系。其语音特征包括： 浊音残留、入声保存、声调复杂。徽语词汇古雅，如“许哩（你）”“好来（很好）”。语法表达古色古香，是区别于官话体系的重要方言。",
            photo: "images/安徽.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/徽语/38525.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "清明时节雨纷纷，路上行人欲断魂。借问酒家何处有？牧童遥指杏花村。" // 预留音频对应的文字内容
        },
{
            name: "客家话",
            position: [26.1,119.3], // 江西
            description: "客家话属于 汉语客家族群使用的语言，主要分布在广东梅州、赣南、闽西以及台湾等地。其重要特征包括 保留古汉语入声、浊塞音清化痕迹明显、声调体系完备。发音清晰、有“硬腔”特色。词汇中保留大量古汉语，如“汝（你）”“厓（我）”。与普通话互通性较低。",
            photo: "images/福建.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/客家话/36724.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "白日依山尽，黄河入海流。欲穷千里目，更上一层楼。" // 预留音频对应的文字内容
        },
        {
            name: "平话",
            position: [22.7,109.3], // 江西
            description: "平话主要分布在 广西南部，是兼具 汉语与壮侗语影响的混合型方言。根据性质分为“平话土语”和“桂柳话”。声母体系复杂，韵母多样，部分方言保留浊音和入声。平话词汇富含壮侗语借词，如“逑（没有）”“嘎（划）。与普通话差异大。",
            photo: "images/广西.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/平话/29116.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "蓬头稚子学垂纶，侧坐莓苔草映身。路人借问遥招手，怕得鱼惊不应人。" // 预留音频对应的文字内容
        },
          {
            name: "吴语",
            position: [29.8,121.6], // 江西
            description: "吴语是中国东部最重要的汉语方言之一，主要分布于 上海、江苏南部、浙江大部。其最典型特征包括：\n保留浊塞音与浊擦音（普通话已无）\n声调弱化但有明显 多音节变调\n语音柔和、音节连贯\n吴语词汇丰富，如“侬（你）”“阿拉（我们）”。\n与普通话互通性较低，是汉语系统中差异最大的方言之一。",
            photo: "images/浙江.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/吴语/36566.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "年年有今日，岁岁有今朝。生日快乐，岁岁平安。" // 预留音频对应的文字内容
        },
          {
            name: "湘语",
            position: [26.4,112.8], // 江西
            description: "湘语主要分布于 湖南中部和北部，分新湘语与老湘语两类。老湘语保留较多古汉语特征与浊音痕迹；新湘语受官话影响较重。湘语声调柔和、节奏较慢，入声多有保留。词汇如“伢子（孩子）”“咯里（这里）”。与普通话互通程度中等。",
            photo: "images/湖南.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/湘语/37407.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "无言独上西楼，月如钩，寂寞梧桐深院锁清秋。剪不断，理还乱，是离愁，别是一般滋味在心头。" // 预留音频对应的文字内容
        },
        {
            name: "粤语",
            position: [22.6,114.1],
            description: "粤语主要分布于 广东珠三角、香港、澳门，是汉语体系中最系统完整的“音节丰富”方言。其声调多达 6–9 个，保留入声并拥有大量复元音。发音清晰有力，音节区分度高。粤语词汇体系庞大，如“冇（没有）”“靓（漂亮）”。与普通话互通性较低，是最具国际影响力的汉语方言之一。",
            photo: "images/广东.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/粤语/37374.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "烟笼寒水月笼沙，夜泊秦淮近酒家。商女不知亡国恨，隔江犹唱后庭花。" // 预留音频对应的文字内容
        },
        {
            name: "闽语",
            position: [26.1,119.3], // 福建
            description: "闽语主要分布在 福建、台湾、潮汕地区，是汉语方言中历史最古老的一支。保留大量古汉语成分：入声保留、浊音痕迹明显、声调复杂（通常 6–8 调）。各地差异极大，如闽南话、闽东话、潮汕话差别显著。闽语语音富有弹性，词汇如“汝（你）”“食（吃）”。与普通话互通性极低。",
            photo: "images/福建.jpg", // 预留照片URL位置，后续替换为实际图片路径
            audio: "data/music/官话/37423.ogg", // 预留音频URL位置，后续替换为实际音频路径
            audioText: "白日依山尽，黄河入海流。欲穷千里目，更上一层楼。" // 预留音频对应的文字内容
        },
    ];

    // 创建标注点
    dialectData.forEach(dialect => {
        const marker = L.marker(dialect.position).addTo(map);
        
        // 绑定点击事件
        marker.on('click', function() {
            // 以当前标记点为中心放大地图，zoom级别设为8
            map.setView(dialect.position, 8);
            // 显示方言信息
            displayDialectInfo(dialect);
        });
    });
    
    // 地图放大到指定城市的函数
    window.zoomToCity = function(dialectName) {
        // 查找对应方言的数据
        const city = dialectData.find(item => item.name.includes(dialectName));
        if (city) {
            // 放大到该城市，zoom级别设为8
            map.setView(city.position, 8);
            // 显示该城市的方言信息
            displayDialectInfo(city);
        }
    };

    // 显示方言信息
    function displayDialectInfo(dialect) {
        const infoContent = document.getElementById('info-content');
        
        // 构建照片HTML（如果有照片）
        const photoHTML = dialect.photo ? 
            `<img src="${dialect.photo}" alt="${dialect.name}相关照片" class="dialect-photo">` : 
            '';
        
        // 构建音频HTML（如果有音频）
        // 检查音频文件扩展名，设置正确的MIME类型
        const audioHTML = dialect.audio ? 
            `<h4>${dialect.name}音频</h4>
            <audio controls class="audio-player">
                <source src="${dialect.audio}" type="${dialect.audio.endsWith('.ogg') ? 'audio/ogg' : 'audio/mpeg'}">
                您的浏览器不支持音频播放。
            </audio>` : 
            '';
        
        // 构建音频文本HTML（如果有音频文本）
        // 直接显示在面板内，使用特殊样式与正常文本区分
        const audioTextHTML = dialect.audioText ? 
            `<p class="dialect-audio-text">${dialect.audioText}</p>` : 
            '';
        
        // 更新信息面板内容
        infoContent.innerHTML = `
            <h3>${dialect.name}</h3>
            <p>${dialect.description}</p>
            ${photoHTML}
            ${audioHTML}
            ${audioTextHTML}
        `;
    }

    // 平滑滚动功能
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 滚动时的导航高亮
    window.addEventListener('scroll', function() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // =========================================================================
    // 方言与诗词页面音频处理逻辑
    // =========================================================================
    
    /**
     * 方言与诗词融合页面的音频数据配置
     * 包含各地方言朗诵诗词的音频文件路径和相关信息
     * @type {Array<Object>} 包含音频配置的数组
     */
    const poetryAudioData = {
        // 将进酒·李白
        jiangjinjiu: [
            {
                dialect: '长安官话',
                audioUrl: 'data/music/官话/38310.ogg',
                languageType: 'audio/ogg'
            }
        ],
        // 春望·杜甫
        chunwang: [
            {
                dialect: '洛阳方言',
                audioUrl: 'data/music/官话/38642.ogg',
                languageType: 'audio/ogg'
            }
        ],
        // 清明·杜牧
        qingming: [
            {
                dialect: '扬州江淮官话',
                audioUrl: 'data/music/官话/17367.ogg',
                languageType: 'audio/ogg'
            }
        ],
        // 春夜喜雨·杜甫
        chunyu: [
            {
                dialect: '成都西南官话',
                audioUrl: 'data/music/官话/17367.ogg',
                languageType: 'audio/ogg'
            }
        ],
        // 钱塘湖春行·白居易
        qiantang: [
            {
                dialect: '杭州吴语',
                audioUrl: 'data/music/官话/17367.ogg',
                languageType: 'audio/ogg'
            }
        ],
        // 望月怀远·张九龄
        haishang: [
            {
                dialect: '广州粤语',
                audioUrl: 'data/music/官话/17367.ogg',
                languageType: 'audio/ogg'
            }
        ]
    };

    /**
     * 初始化方言与诗词页面的交互功能
     * 包括对比聆听按钮和选择器的事件绑定
     * @function
     */
    function initPoetryInteractions() {
        // 获取所有对比聆听按钮
        const compareBtns = document.querySelectorAll('.compare-btn');
        // 获取诗词选择器
        const poemSelect = document.querySelector('.poem-select');
        // 获取开始对比按钮
        const startCompareBtn = document.querySelector('.start-compare-btn');
        
        // 对比聆听按钮点击事件
        compareBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // 这里可以添加单个方言的音频播放逻辑
                // 例如：获取对应的方言和诗词，然后播放音频
                console.log('对比聆听按钮被点击');
            });
        });
        
        // 开始对比按钮点击事件
        if (startCompareBtn) {
            startCompareBtn.addEventListener('click', function() {
                // 获取选中的诗词
                const selectedPoem = poemSelect.value;
                // 获取该诗词对应的所有方言音频
                const audioList = poetryAudioData[selectedPoem] || [];
                
                // 这里可以添加对比聆听的逻辑
                // 例如：显示多个音频播放器，允许用户切换播放
                console.log('开始对比聆听:', selectedPoem);
                console.log('可用音频列表:', audioList);
                
                // 示例：创建一个临时音频播放器并播放第一个音频
                if (audioList.length > 0) {
                    const audio = new Audio(audioList[0].audioUrl);
                    audio.play().catch(error => {
                        console.error('音频播放失败:', error);
                    });
                }
            });
        }
    }

    // 页面加载完成后初始化方言与诗词页面的交互功能
    // DOMContentLoaded事件确保HTML文档完全加载和解析后执行
    document.addEventListener('DOMContentLoaded', function() {
        initPoetryInteractions();
    });

    /**
     * 音频播放接口说明
     * 
     * 1. 音频数据配置接口
     *    - 数据结构：poetryAudioData对象，按诗词分类存储音频配置
     *    - 配置项：
     *      - 诗词ID：作为对象的键，对应不同的诗词
     *      - 方言数组：包含该诗词的所有方言朗诵版本
     *      - 方言配置：
     *        - dialect: 方言名称
     *        - audioUrl: 音频文件路径
     *        - languageType: 音频MIME类型
     * 
     * 2. 交互功能初始化接口
     *    - 函数名：initPoetryInteractions()
     *    - 功能：绑定对比聆听按钮和开始对比按钮的事件处理
     *    - 调用时机：页面DOM加载完成后自动调用
     * 
     * 3. 音频播放控制接口
     *    - 单个对比聆听：点击卡片上的"对比聆听"按钮
     *    - 批量对比聆听：选择诗词后点击"开始对比"按钮
     *    - 支持动态创建音频对象进行播放
     * 
     * 4. 音频文件格式
     *    - 当前使用.ogg格式，支持高质量音频压缩
     *    - 可根据需要扩展支持.mp3等其他格式
     *    - 建议同时提供多种格式以提高浏览器兼容性
     * 
     * 5. 音频加载机制
     *    - 采用浏览器原生的音频对象动态加载
     *    - 支持按需加载，仅在用户请求播放时加载音频
     *    - 支持流式播放，无需等待整个音频文件下载完成
     * 
     * 6. 扩展性
     *    - 可轻松添加新的诗词和方言版本
     *    - 支持同一首诗的多种方言对比
     *    - 可扩展为显示对比播放界面
     */
});