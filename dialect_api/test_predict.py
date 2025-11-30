import requests
import os

# 测试音频文件路径
audio_path = '../data/music/官话/17367.ogg'

# 检查文件是否存在
if not os.path.exists(audio_path):
    print(f"错误：音频文件不存在: {audio_path}")
    exit(1)

print(f"使用音频文件: {audio_path}")
print(f"文件大小: {os.path.getsize(audio_path)} 字节")

# 创建请求
url = 'http://localhost:5000/predict'
files = {'audio': open(audio_path, 'rb')}

try:
    print("发送POST请求到predict端点...")
    response = requests.post(url, files=files, timeout=30)
    print(f"HTTP状态码: {response.status_code}")
    print(f"响应头: {dict(response.headers)}")
    print(f"响应内容: {response.text}")
except Exception as e:
    print(f"请求失败: {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()
finally:
    files['audio'].close()