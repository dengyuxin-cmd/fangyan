// 定义方言区域映射关系
const dialectRegions = {
    '官话': ['云南省', '内蒙古自治区', '北京市', '吉林省', '四川省', '天津市', '宁夏回族自治区', '山东省', '新疆维吾尔自治区', '江苏省', '河北省', '河南省', '湖北省', '甘肃省', '西藏自治区', '贵州省', '辽宁省', '重庆市', '陕西省', '青海省', '黑龙江省'],
    '赣语': ['江西省'],
    '粤语': ['广东省', '香港特别行政区', '广西壮族自治区'],
    '湘语': ['湖南省'],
    '晋语': ['山西省'],
    '徽语': ['安徽省'],
    '平话': ['广西壮族自治区'],
    '客家话': ['台湾省', '福建省', '广东省', '江西省'],
    '吴语': ['上海市', '浙江省'],
    '闽语': ['福建省', '台湾省', '海南省', '广东省']
};

// 定义方言高亮颜色映射 - 与光环颜色保持一致
const dialectColors = {
    '官话': '#5470c6',      // 深蓝 - 与光环颜色一致
    '吴语': '#91cc75',      // 浅绿 - 与光环颜色一致
    '粤语': '#fac858',      // 金黄 - 与光环颜色一致
    '闽语': '#ee6666',      // 红色 - 与光环颜色一致
    '客家话': '#73c0de',    // 天蓝 - 与光环颜色一致
    '湘语': '#3ba272',      // 深绿 - 与光环颜色一致
    '赣语': '#fc8452',      // 橙红 - 与光环颜色一致
    '晋语': '#9a60b4',      // 紫色 - 新增
    '徽语': '#ffdb5c',      // 黄色 - 新增
    '平话': '#ffa726'       // 橙色 - 新增
};

// 地图初始化函数
function initMap() {
    // 创建地图实例
    const map = L.map('dialect-map', {
        zoomControl: false,
        attributionControl: false
    }).setView([35.8617, 104.1954], 4); // 中国中心位置

    // 添加OpenStreetMap图层
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        timeout: 10000, // 增加超时时间
        errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' // 错误占位图
    }).addTo(map);

    // 添加缩放控件
    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);

    // 用于存储GeoJSON图层
    let geojsonLayer = null;
    // 用于存储需要高亮的图层
    let highlightedLayers = [];

    // 加载中国省域GeoJSON数据
    fetch('data/中国省域.geojson')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('GeoJSON数据加载成功:', data.features.length, '个区域');

            // 定义默认样式
            function defaultStyle(feature) {
                return {
                    fillColor: '#f0f0f0',
                    weight: 1,
                    opacity: 1,
                    color: '#999999',
                    fillOpacity: 0.6
                };
            }

            // 定义高亮样式
            function highlightStyle() {
                return {
                    fillColor: '#ff6b35',
                    weight: 3,
                    opacity: 1,
                    color: '#ff3d00',
                    fillOpacity: 0.9
                };
            }

            // 创建GeoJSON图层
            geojsonLayer = L.geoJSON(data, {
                style: defaultStyle
            }).addTo(map);

            // 存储地图和图层实例到全局变量，方便其他函数调用
            window.dialectMap = map;
            window.geojsonLayer = geojsonLayer;
            window.dialectRegions = dialectRegions;
            window.highlightedLayers = highlightedLayers;
        })
        .catch(error => {
            console.error('加载GeoJSON数据失败:', error);
        });
}

// 根据方言类型高亮显示对应区域
function highlightDialectRegions(dialectType) {
    if (!window.geojsonLayer || !window.dialectMap) {
        console.error('地图尚未初始化');
        return;
    }

    const map = window.dialectMap;
    const geojsonLayer = window.geojsonLayer;
    const regions = dialectRegions[dialectType] || [];
    console.log(`高亮显示方言区域: ${dialectType}`, regions);

    // 重置所有图层样式
    geojsonLayer.eachLayer(layer => {
        if (layer.feature && layer.feature.properties) {
            layer.setStyle({
                fillColor: '#f0f0f0',
                weight: 1,
                opacity: 1,
                color: '#999999',
                fillOpacity: 0.6
            });
        }
    });

    // 清除之前的高亮图层数组
    window.highlightedLayers = [];

    // 高亮显示对应区域并收集这些图层
    geojsonLayer.eachLayer(layer => {
        if (layer.feature && layer.feature.properties) {
            const provinceName = layer.feature.properties.name;
            if (regions.includes(provinceName)) {
                // 获取当前方言的高亮颜色
                const fillColor = dialectColors[dialectType] || '#ff6b35';
                const borderColor = fillColor.replace(/([0-9a-fA-F]{2})$/i, (match) => {
                    // 生成稍深的边框颜色
                    const value = Math.max(0, parseInt(match, 16) - 30).toString(16).padStart(2, '0');
                    return value;
                });
                
                layer.setStyle({
                    fillColor: fillColor,
                    weight: 3,
                    opacity: 1,
                    color: borderColor,
                    fillOpacity: 0.9
                });
                window.highlightedLayers.push(layer);
            }
        }
    });

    // 如果有对应的区域，放大显示所有高亮区域
    if (window.highlightedLayers.length > 0) {
        // 创建一个包含所有高亮区域的边界
        const bounds = L.latLngBounds();
        window.highlightedLayers.forEach(layer => {
            bounds.extend(layer.getBounds());
        });
        
        // 放大到所有高亮区域
        map.fitBounds(bounds, { padding: [100, 100], maxZoom: 6 });
    }
}

// 初始化地图
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化，确保页面其他元素已加载完成
    setTimeout(initMap, 500);

    // 监听光环点击事件的函数
    function setupAuraClickEvents() {
        // 查找所有方言触发元素：光环、标签云和柱状图
        const auraElements = document.querySelectorAll(
            '#dialect-intro .aura-item, .dialect-auras .aura-item, ' +
            '#echarts-container .tagcloud-item, .tagcloud-item, ' +
            '.histogram-bar, .histogram-container [data-dialect]'
        );
        
        console.log('找到方言触发元素数量:', auraElements.length);
        
        auraElements.forEach(element => {
            // 获取方言类型
            let dialectType = element.getAttribute('data-dialect');
            
            // 如果没有data-dialect属性，尝试从文本内容中获取
            if (!dialectType) {
                const text = element.textContent || element.innerText;
                // 从文本中提取方言类型
                const dialectMatch = text.match(/^(官话|赣语|粤语|湘语|晋语|徽语|平话|客家话|吴语|闽语)$/);
                if (dialectMatch) {
                    dialectType = dialectMatch[1];
                    // 添加data-dialect属性，方便后续使用
                    element.setAttribute('data-dialect', dialectType);
                    console.log('为元素添加data-dialect属性:', dialectType);
                }
            }
            
            // 添加点击事件
            if (dialectType) {
                // 移除之前的点击事件，避免重复绑定
                element.removeEventListener('click', element.dialectClickHandler);
                
                // 创建新的点击事件处理函数
                element.dialectClickHandler = function(e) {
                    if (element.tagName === 'A') {
                        e.preventDefault();
                    }
                    e.stopPropagation();
                    console.log('点击方言元素:', dialectType);
                    highlightDialectRegions(dialectType);
                };
                
                // 添加点击事件
                element.addEventListener('click', element.dialectClickHandler);
            }
        });
    }
    
    // 立即设置一次事件监听
    setupAuraClickEvents();
    
    // 每隔1秒检查一次光环元素，确保动态生成的元素也能被绑定事件
    setInterval(setupAuraClickEvents, 1000);
    
    // 当页面滚动时，也检查一下
    window.addEventListener('scroll', setupAuraClickEvents);
});
