// 调试信息输出函数
function debugLog(message) {
    console.log(message);
    // 将调试信息显示在页面上
    const debugInfo = document.getElementById('debug-info');
    if (debugInfo) {
        debugInfo.innerHTML += message + '<br>';
    }
}

// 方言详细数据
const dialectDetails = {
    '官话': {
        name: '官话',
        population: 980000000,
        percentage: '70',
        description: '官话是中国使用最广泛的方言，分布于全国各地，是现代汉语标准语（普通话）的基础。官话方言内部差异较小，主要分为东北官话、华北官话、西北官话、西南官话等次方言。',
        audio: 'data/music/官话/37419.ogg'
    },
    '吴语': {
        name: '吴语',
        population: 112000000,
        percentage: '8',
        description: '吴语主要分布在江苏、浙江、上海等地，以苏州话和上海话为代表，语音柔和动听。吴语保留了较多古汉语特征，尤其是在词汇和语法方面。',
        audio: 'data/music/吴语/36566.ogg'
    },
    '粤语': {
        name: '粤语',
        population: 98000000,
        percentage: '7',
        description: '粤语主要分布在广东、广西、香港、澳门等地，是中国南方重要的方言之一，保留了较多古汉语特征。粤语在海外华人社区也有广泛使用。',
        audio: 'data/music/粤语/37374.ogg'
    },
    '闽语': {
        name: '闽语',
        population: 84000000,
        percentage: '6',
        description: '闽语主要分布在福建、台湾、广东潮汕地区等地，内部差异较大，分为多个次方言。闽语是汉语方言中最复杂的之一，保留了大量古汉语语音特征。',
        audio: 'data/music/官话/37423.ogg'
    },
    '客家话': {
        name: '客家话',
        population: 70000000,
        percentage: '5',
        description: '客家话是客家民系使用的方言，分布于广东、福建、江西、台湾等地，保留了较多中古汉语特征。客家话在海外华人社区也有一定使用人群。',
        audio: 'data/music/客家话/36724.ogg'
    },
    '湘语': {
        name: '湘语',
        population: 56000000,
        percentage: '4',
        description: '湘语主要分布在湖南地区，以长沙话为代表，语音特点鲜明。湘语内部差异较大，分为新湘语和老湘语两大系统。',
        audio: 'data/music/湘语/37407.ogg'
    },
    '赣语': {
        name: '赣语',
        population: 42000000,
        percentage: '3',
        description: '赣语主要分布在江西地区，是中国东南地区的重要方言之一。赣语与客家话、吴语等方言有密切的历史渊源。',
        audio: 'data/music/赣语/37105.ogg'
    }
};

// 初始化方言标签云
function initDialectChart() {
    debugLog('initDialectChart function called');
    
    // 检查容器是否存在
    const container = document.getElementById('echarts-container');
    debugLog('Container found: ' + (container ? 'Yes' : 'No'));
    
    if (!container) {
        debugLog('ERROR: Container not found!');
        return;
    }
    
    try {
        // 设置容器样式为相对定位，用于容纳标签云
        container.style.position = 'relative';
        container.style.display = 'flex';
        container.style.justifyContent = 'center';
        container.style.alignItems = 'center';
        
        // 清空容器内容
        container.innerHTML = '';
        
        // 创建标签云容器
        const tagCloudContainer = document.createElement('div');
        tagCloudContainer.id = 'tagcloud-container';
        tagCloudContainer.style.width = '100%';
        tagCloudContainer.style.height = '100%';
        tagCloudContainer.style.display = 'flex';
        tagCloudContainer.style.justifyContent = 'center';
        tagCloudContainer.style.alignItems = 'center';
        container.appendChild(tagCloudContainer);
        
        // 创建七个方言标签数据
        const dialectTags = [
            { name: '官话', weight: 60, color: '#5470c6' },
            { name: '吴语', weight: 10, color: '#91cc75' },
            { name: '粤语', weight: 9, color: '#fac858' },
            { name: '闽语', weight: 8, color: '#ee6666' },
            { name: '客家话', weight: 7, color: '#73c0de' },
            { name: '湘语', weight: 6, color: '#3ba272' },
            { name: '赣语', weight: 5, color: '#fc8452' }
        ];
        
        // 初始化标签云
        if (typeof TagCloud !== 'undefined') {
            debugLog('TagCloud library available: Yes');
            
            // 转换标签数据格式为本地TagCloud类需要的格式
            const tagData = dialectTags.map(dialect => {
                return {
                    text: dialect.name,
                    onclick: function(e) {
                        e.preventDefault();
                        debugLog('Tag clicked: ' + dialect.name);
                        
                        // 根据方言名称获取详细信息
                        const dialectDetail = dialectDetails[dialect.name];
                        if (dialectDetail) {
                            debugLog('Dialect details found: ' + dialectDetail.name);
                            showDialectInfo(dialectDetail);
                            
                            // 调用地图放大函数，将地图定位到对应方言的城市
                            if (typeof zoomToCity === 'function') {
                                zoomToCity(dialect.name);
                            }
                        } else {
                            debugLog('Dialect details not found for: ' + dialect.name);
                        }
                    }
                };
            });
            
            // 创建标签云
            const tagCloud = new TagCloud(tagCloudContainer, tagData, {
                radius: 90, // 减小半径，使标签更紧凑
                maxSpeed: 'fast', // 最大旋转速度
                initSpeed: 'normal', // 初始旋转速度
                keep: true, // 是否保持旋转
                direction: 135 // 初始旋转方向
            });
            
            // 等待一下，确保标签元素已经创建
            setTimeout(() => {
                const items = tagCloudContainer.querySelectorAll('.tagcloud-item');
                items.forEach((item, index) => {
                    const dialect = dialectTags[index];
                    // 设置标签样式为发光的球，减小尺寸
                    item.style.display = 'flex';
                    item.style.justifyContent = 'center';
                    item.style.alignItems = 'center';
                    
                    // 减小球体大小，使标签更紧凑
                    let size;
                    if (dialect.name === '官话') {
                        size = `${dialect.weight * 1.2 + 8}px`;
                    } else {
                        size = `${dialect.weight * 2.4 + 15}px`;
                    }
                    
                    item.style.width = size;
                    item.style.height = size;
                    item.style.borderRadius = '50%';
                    item.style.background = `${dialect.color}33`;
                    item.style.border = `2px solid ${dialect.color}`;
                    item.style.boxShadow = `0 0 20px ${dialect.color}, 0 0 40px ${dialect.color}44`;
                    item.style.color = dialect.color;
                    item.style.fontSize = '12px';
                    item.style.fontFamily = '楷体, KaiTi, serif';
                    item.style.fontWeight = 'bold';
                    item.style.textDecoration = 'none';
                    item.style.transition = 'all 0.3s ease';
                    item.style.zIndex = dialect.weight;
                    
                    // 添加悬停效果
                    item.addEventListener('mouseenter', function() {
                        this.style.transform = 'scale(1.2)';
                        this.style.boxShadow = `0 0 30px ${dialect.color}, 0 0 60px ${dialect.color}66`;
                        this.style.zIndex = 100;
                    });
                    
                    item.addEventListener('mouseleave', function() {
                        this.style.transform = 'scale(1)';
                        this.style.boxShadow = `0 0 20px ${dialect.color}, 0 0 40px ${dialect.color}44`;
                        this.style.zIndex = dialect.weight;
                    });
                });
            }, 100);
            
            debugLog('TagCloud initialized successfully');
        } else {
            debugLog('ERROR: TagCloud library not available!');
            // 如果TagCloud库不可用，显示备用内容
            tagCloudContainer.innerHTML = '<p style="color: red; text-align: center;">标签云库加载失败，请检查网络连接</p>';
        }
        
        debugLog('initDialectChart function completed successfully');
    } catch (error) {
        debugLog('ERROR in initDialectChart: ' + error.message);
        debugLog('ERROR stack: ' + error.stack);
    }
}



// 显示方言详细信息
function showDialectInfo(dialect) {
    const contentElement = document.getElementById('dialect-content');
    const audioElement = document.getElementById('dialect-audio');

    // 格式化使用人口
    const populationFormatted = (dialect.population / 100000000).toFixed(1);

    // 显示方言信息
    contentElement.innerHTML = `
        <h4>${dialect.name}</h4>
        <p><strong>使用人口:</strong> ${populationFormatted}亿人</p>
        <p><strong>占比:</strong> ${dialect.percentage}%</p>
        <p><strong>特点:</strong> ${dialect.description}</p>
    `;

    // 显示音频播放器
    audioElement.innerHTML = `
        <h4>方言音频</h4>
        <audio controls>
            <source src="${dialect.audio}" type="audio/mpeg">
            您的浏览器不支持音频播放。
        </audio>
    `;
}

// 初始化图表
if (document.readyState === 'loading') {
    // 文档正在加载中，添加DOMContentLoaded事件监听器
    document.addEventListener('DOMContentLoaded', initDialectChart);
} else {
    // 文档已经加载完成，直接调用初始化函数
    initDialectChart();
}