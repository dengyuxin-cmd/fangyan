import os
import requests

# 方言目录
music_dir = '../data/music'

# 获取所有方言目录
for dialect_dir in os.listdir(music_dir):
    if dialect_dir == '分类文档':
        continue
    
    dialect_path = os.path.join(music_dir, dialect_dir)
    if not os.path.isdir(dialect_path):
        continue
    
    # 获取该方言下的所有音频文件
    audio_files = [f for f in os.listdir(dialect_path) if f.endswith('.ogg')]
    
    for audio_file in audio_files:
        audio_path = os.path.join(dialect_path, audio_file)
        print(f"\n测试文件: {dialect_dir}/{audio_file}")
        
        # 创建请求
        url = 'http://localhost:5000/predict'
        files = {'audio': open(audio_path, 'rb')}
        
        try:
            response = requests.post(url, files=files, timeout=30)
            result = response.json()
            print(f"实际方言: {dialect_dir}")
            print(f"识别结果: {result['dialect']}")
            print(f"置信度: {result['confidence']}%")
        except Exception as e:
            print(f"请求失败: {e}")
        finally:
            files['audio'].close()