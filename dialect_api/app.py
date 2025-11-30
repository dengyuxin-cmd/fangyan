from flask import Flask, request, jsonify
from tensorflow.keras.models import load_model
from tensorflow.keras.utils import CustomObjectScope
from tensorflow.keras.initializers import GlorotUniform
import joblib
import numpy as np
from flask_cors import CORS  # 解决跨域问题
import librosa  # 用于音频处理
import webrtcvad  # 用于语音活动检测
import os

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 音频参数
SAMPLE_RATE = 16000
AUDIO_DURATION = 3  # 秒
N_MELS = 128
N_FFT = 2048
HOP_LENGTH = 512
FRAME_DURATION = 30  # ms

# 定义VAD函数
def vad_audio(audio, sample_rate):
    """
    使用WebRTC VAD进行语音活动检测
    :param audio: 音频数据
    :param sample_rate: 采样率
    :return: 保留语音部分的音频数据
    """
    vad = webrtcvad.Vad()
    vad.set_mode(3)  # 最激进的模式
    
    # 将音频转换为16位PCM格式
    audio_pcm = (audio * 32767).astype(np.int16)
    
    # 计算帧大小
    frame_size = int(sample_rate * FRAME_DURATION / 1000)  # 30ms的帧大小
    frames = [audio_pcm[i:i+frame_size] for i in range(0, len(audio_pcm), frame_size)]
    
    # 确保所有帧大小一致
    frames = [frame for frame in frames if len(frame) == frame_size]
    
    # 应用VAD
    voiced_frames = [frame for frame, is_voiced in zip(frames, [vad.is_speech(frame.tobytes(), sample_rate) for frame in frames]) if is_voiced]
    
    # 如果没有检测到语音，返回原始音频
    if not voiced_frames:
        return audio
    
    # 合并语音帧
    voiced_audio_pcm = np.concatenate(voiced_frames)
    voiced_audio = voiced_audio_pcm.astype(np.float32) / 32767
    
    return voiced_audio

# 加载模型和标签编码器
with CustomObjectScope({'GlorotUniform': GlorotUniform()}):
    model = load_model('best_model.keras')
label_encoder = joblib.load('label_encoder.joblib')

# 定义音频预处理函数（根据你的模型训练时的预处理方式实现）
def preprocess_audio(audio_path):
    try:
        print(f"开始处理音频文件: {audio_path}")
        print(f"文件存在: {os.path.exists(audio_path)}")
        print(f"文件大小: {os.path.getsize(audio_path)} 字节")
        
        # 加载音频文件，先不指定采样率
        audio, sr = librosa.load(audio_path, sr=None, mono=False)
        print(f"音频加载成功，原始采样率: {sr}，原始形状: {audio.shape}")
        
        # 转换为单通道
        if len(audio.shape) > 1:
            audio = librosa.to_mono(audio)
            print(f"已转换为单通道，新形状: {audio.shape}")
        
        # 重采样到目标采样率
        if sr != SAMPLE_RATE:
            audio = librosa.resample(audio, orig_sr=sr, target_sr=SAMPLE_RATE)
            print(f"已重采样到 {SAMPLE_RATE}，新形状: {audio.shape}")
        
        # 应用VAD
        audio = vad_audio(audio, SAMPLE_RATE)
        print(f"VAD处理后音频长度: {len(audio)} 样本")
        
        # 调整音频长度，截取或填充到固定长度
        target_length = int(SAMPLE_RATE * AUDIO_DURATION)  # 3秒
        print(f"目标长度: {target_length} 样本")
        if len(audio) > target_length:
            audio = audio[:target_length]
            print(f"音频太长，已截取到目标长度: {len(audio)} 样本")
        elif len(audio) < target_length:
            audio = np.pad(audio, (0, target_length - len(audio)), 'constant')
            print(f"音频太短，已填充到目标长度: {len(audio)} 样本")
        
        # 提取Mel Spectrogram特征（与predict.py保持一致）
        print("开始提取Mel Spectrogram特征...")
        mel_spec = librosa.feature.melspectrogram(
            y=audio, 
            sr=SAMPLE_RATE, 
            n_mels=N_MELS, 
            n_fft=N_FFT, 
            hop_length=HOP_LENGTH
        )
        
        # 转换为dB刻度
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)
        print(f"Mel Spectrogram特征形状: {mel_spec_db.shape}")
        
        # 确保特征图形状匹配模型期望的128x94
        # 如果不匹配，调整形状
        if mel_spec_db.shape[0] != 128 or mel_spec_db.shape[1] != 94:
            # 使用填充或截断来调整形状
            if mel_spec_db.shape[0] < 128:
                mel_spec_db = np.pad(mel_spec_db, ((0, 128 - mel_spec_db.shape[0]), (0, 0)), mode='constant')
            else:
                mel_spec_db = mel_spec_db[:128, :]
            
            if mel_spec_db.shape[1] < 94:
                mel_spec_db = np.pad(mel_spec_db, ((0, 0), (0, 94 - mel_spec_db.shape[1])), mode='constant')
            else:
                mel_spec_db = mel_spec_db[:, :94]
            
            print(f"调整后特征形状: {mel_spec_db.shape}")
        
        # 扩展维度，用于模型输入：(1, 128, 94, 1)
        features = np.expand_dims(mel_spec_db, axis=0)
        features = np.expand_dims(features, axis=-1)
        print(f"最终输入形状: {features.shape}")
        
        return features
    except Exception as e:
        print(f"音频预处理错误: {e}")
        import traceback
        traceback.print_exc()
        raise

@app.route('/predict', methods=['POST'])
def predict_dialect():
    try:
        print("接收到预测请求")
        # 接收前端传来的音频数据
        if 'audio' not in request.files:
            print("未上传音频文件")
            return jsonify({'success': False, 'error': '未上传音频文件'})
        
        audio_file = request.files['audio']
        if audio_file.filename == '':
            print("未选择音频文件")
            return jsonify({'success': False, 'error': '未选择音频文件'})
        
        print(f"收到音频文件: {audio_file.filename}")
        
        # 保存音频文件到临时目录
        temp_dir = 'temp'
        if not os.path.exists(temp_dir):
            os.makedirs(temp_dir)
        
        audio_path = os.path.join(temp_dir, 'temp_audio.wav')
        print(f"保存音频到: {audio_path}")
        audio_file.save(audio_path)
        print(f"音频保存成功，大小: {os.path.getsize(audio_path)} 字节")
        
        # 预处理音频
        print("开始音频预处理")
        features = preprocess_audio(audio_path)
        print("音频预处理完成")
        
        # 模型预测
        print("开始模型预测")
        prediction = model.predict(features)
        print(f"预测结果: {prediction}")
        print(f"预测结果形状: {prediction.shape}")
        print(f"预测结果详细信息: {prediction[0]}")
        predicted_label = np.argmax(prediction)
        print(f"预测标签: {predicted_label}")
        dialect = label_encoder.inverse_transform([predicted_label])[0]
        print(f"识别方言: {dialect}")
        
        # 清理临时文件
        os.remove(audio_path)
        print("临时文件已清理")
        
        # 返回预测结果，将置信度转换为百分比形式
        confidence = float(max(prediction[0])) * 100
        print(f"置信度: {confidence}%")
        return jsonify({
            'success': True,
            'dialect': dialect,
            'confidence': round(confidence, 2)
        })
    except Exception as e:
        print(f"预测过程中发生错误: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        })

@app.route('/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({'status': 'ok', 'message': 'Dialect API is running'})

if __name__ == '__main__':
    # 关闭调试模式，避免自动重新加载导致连接重置
    # 只监视当前目录下的.py文件变化
    app.run(debug=False, port=5000, host='0.0.0.0')
