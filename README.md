# 方言识别系统

## 项目简介
这是一个基于深度学习的方言识别系统，包含前端页面和后端API。用户可以通过上传音频文件，系统会自动识别出方言类型。

## 系统组成

### 1. 后端API (dialect_api)
- 使用Flask框架开发
- 提供音频文件上传和方言识别功能
- 模型文件：best_model.keras
- 标签编码器：label_encoder.joblib

### 2. 前端页面
- 基于HTML、CSS和JavaScript开发
- 包含方言知识介绍、统计数据和互动地图
- 新增音频上传和方言识别功能

## 快速开始

### 1. 启动后端API

```bash
# 进入API目录
cd dialect_api

# 安装依赖
pip install -r requirements.txt

# 启动Flask服务器
python app.py
```

服务器将在 `http://localhost:5000` 上运行。

### 2. 访问前端页面

直接在浏览器中打开 `index.html` 文件，或者使用本地服务器运行：

```bash
# 使用Python内置服务器
python -m http.server 8000
```

然后在浏览器中访问 `http://localhost:8000`

## 使用说明

1. 在前端页面中，滚动到页面底部，找到"方言识别"部分
2. 点击"选择音频文件"按钮，选择一个音频文件（支持常见音频格式如MP3、WAV等）
3. 音频文件上传后，点击"开始识别"按钮
4. 等待识别结果，系统会显示识别出的方言类型和置信度

## API接口说明

### 健康检查接口
- URL: `/health`
- 方法: GET
- 描述: 检查API服务器是否正常运行
- 返回示例:
  ```json
  {
    "status": "ok",
    "message": "Dialect API is running"
  }
  ```

### 方言识别接口
- URL: `/predict`
- 方法: POST
- 描述: 上传音频文件并识别方言
- 请求参数: 表单数据，包含名为"audio"的文件字段
- 返回示例:
  ```json
  {
    "success": true,
    "dialect": "四川方言",
    "confidence": 95.67
  }
  ```

## 技术栈

- 后端: Flask, Keras, Librosa, NumPy
- 前端: HTML, CSS, JavaScript, ECharts

## 注意事项

1. 确保Python版本为3.8或更高
2. 确保已安装所有依赖包
3. 音频文件建议时长在1-5秒之间，以获得最佳识别效果
4. 支持的音频格式：WAV, MP3, OGG等
5. 确保Flask服务器在使用前端功能前已经启动

## 项目结构

```
fangyan2/
├── index.html           # 主页面
├── css/
│   └── styles.css      # 样式文件
├── js/
│   └── script.js       # JavaScript功能
├── data/               # 数据文件
├── dialect_api/        # 后端API
│   ├── app.py          # Flask应用
│   ├── requirements.txt # 依赖列表
│   ├── best_model.keras # 模型文件
│   └── label_encoder.joblib # 标签编码器
└── README.md           # 项目说明
```