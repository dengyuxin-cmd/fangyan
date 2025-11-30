// 等待DOM加载完成
const audioFile = document.getElementById('audio-file');
const uploadBtnText = document.getElementById('upload-btn-text');
const fileInfo = document.querySelector('.file-info');
const audioElement = document.getElementById('audio-element');
const identifyBtn = document.getElementById('identify-btn');
const loading = document.querySelector('.loading');
const resultSection = document.querySelector('.result-section');
const dialectResult = document.getElementById('dialect-result');
const confidenceResult = document.getElementById('confidence-result');
const confidenceFill = document.querySelector('.confidence-fill');
const confidencePercent = document.getElementById('confidence-percent');

// 默认隐藏结果和加载状态
resultSection.style.display = 'none';
loading.style.display = 'none';

// 音频文件选择处理
audioFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        // 更新上传按钮文本
        uploadBtnText.textContent = file.name;
        fileInfo.textContent = `文件大小: ${(file.size / 1024 / 1024).toFixed(2)} MB`;
        fileInfo.style.display = 'block';
        
        // 创建音频URL并设置到音频元素
        const audioUrl = URL.createObjectURL(file);
        audioElement.src = audioUrl;
        
        // 重置结果
        resultSection.style.display = 'none';
    }
});

// 识别按钮点击事件
identifyBtn.addEventListener('click', async () => {
    const file = audioFile.files[0];
    if (!file) {
        alert('请先选择音频文件');
        return;
    }
    
    // 显示加载状态，隐藏结果
    loading.style.display = 'block';
    resultSection.style.display = 'none';
    
    try {
        // 创建FormData对象
        const formData = new FormData();
        formData.append('audio', file);
        
        // 发送POST请求到后端API
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('识别请求失败');
        }
        
        // 解析响应数据
        const result = await response.json();
        
        // 更新结果显示
        dialectResult.textContent = result.dialect;
        confidenceResult.textContent = `${result.confidence}%`;
        confidenceFill.style.width = `${result.confidence}%`;
        confidencePercent.textContent = `${result.confidence}%`;
        
        // 根据置信度设置颜色
        if (result.confidence >= 80) {
            confidenceFill.style.backgroundColor = '#4CAF50'; // 绿色
        } else if (result.confidence >= 50) {
            confidenceFill.style.backgroundColor = '#FFC107'; // 黄色
        } else {
            confidenceFill.style.backgroundColor = '#FF5722'; // 红色
        }
        
        // 显示结果，隐藏加载状态
        resultSection.style.display = 'block';
        loading.style.display = 'none';
        
    } catch (error) {
        console.error('识别出错:', error);
        alert('识别过程中出错，请稍后重试');
        loading.style.display = 'none';
    }
});

// 回到顶部按钮
const backToTop = document.getElementById('back-to-top');

window.onscroll = function() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        backToTop.style.display = 'block';
    } else {
        backToTop.style.display = 'none';
    }
};

backToTop.onclick = function() {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
};
