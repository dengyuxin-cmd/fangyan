import os
import argparse
import numpy as np
import librosa
import webrtcvad
from tensorflow.keras.models import load_model
import joblib
import time
from tensorflow.keras.utils import CustomObjectScope
from tensorflow.keras.initializers import GlorotUniform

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

# 定义特征提取函数
def extract_features(audio_path):
    """
    从音频文件中提取特征
    :param audio_path: 音频文件路径
    :return: 提取的特征
    """
    try:
        # 加载音频文件
        audio, sr = librosa.load(audio_path, sr=None, mono=False)
        
        # 转换为单通道
        if len(audio.shape) > 1:
            audio = librosa.to_mono(audio)
        
        # 重采样到目标采样率
        if sr != SAMPLE_RATE:
            audio = librosa.resample(audio, orig_sr=sr, target_sr=SAMPLE_RATE)
        
        # 应用VAD
        audio = vad_audio(audio, SAMPLE_RATE)
        
        # 如果音频太短，返回None
        if len(audio) < SAMPLE_RATE * 0.5:  # 至少0.5秒
            print(f"警告：音频文件 {audio_path} 太短，可能影响预测结果")
        
        # 调整音频长度，截取或填充到固定长度
        target_length = int(SAMPLE_RATE * AUDIO_DURATION)  # 3秒
        if len(audio) > target_length:
            audio = audio[:target_length]
        elif len(audio) < target_length:
            audio = np.pad(audio, (0, target_length - len(audio)), 'constant')
        
        # 提取Mel Spectrogram特征（与训练脚本一致）
        mel_spec = librosa.feature.melspectrogram(
            y=audio, 
            sr=SAMPLE_RATE, 
            n_mels=N_MELS, 
            n_fft=N_FFT, 
            hop_length=HOP_LENGTH
        )
        mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)
        
        # 扩展维度，用于模型输入（添加通道维度）
        mel_spec_db = np.expand_dims(mel_spec_db, axis=-1)
        
        return mel_spec_db
    except Exception as e:
        print(f"处理音频文件 {audio_path} 时出错: {e}")
        return None

class DialectPredictor:
    """方言预测器类"""
    
    def __init__(self, model_path, label_encoder_path):
        """
        初始化预测器
        :param model_path: 模型文件路径
        :param label_encoder_path: 标签编码器文件路径
        """
        # 加载标签编码器
        self.label_encoder = joblib.load(label_encoder_path)
        
        # 加载模型
        with CustomObjectScope({'GlorotUniform': GlorotUniform()}):
            self.model = load_model(model_path)
        
        print(f"模型加载成功：{model_path}")
        print(f"支持的方言类别：{self.label_encoder.classes_}")
    
    def predict_single(self, audio_path):
        """
        预测单个音频文件
        :param audio_path: 音频文件路径
        :return: 预测结果和置信度
        """
        # 提取特征
        features = extract_features(audio_path)
        
        if features is None:
            return None, None
        
        # 扩展维度，用于批次预测
        features = np.expand_dims(features, axis=0)
        
        # 进行预测
        predictions = self.model.predict(features, verbose=0)
        
        # 获取预测类别
        predicted_class = np.argmax(predictions, axis=1)[0]
        
        # 转换为方言名称
        predicted_dialect = self.label_encoder.inverse_transform([predicted_class])[0]
        
        # 获取置信度
        confidence = predictions[0][predicted_class] * 100
        
        return predicted_dialect, confidence
    
    def predict_batch(self, audio_paths):
        """
        批量预测音频文件
        :param audio_paths: 音频文件路径列表
        :return: 预测结果列表
        """
        results = []
        for audio_path in audio_paths:
            result = self.predict_single(audio_path)
            results.append((audio_path, result))
        return results

# 主函数
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="方言识别预测脚本")
    parser.add_argument("--audio_path", type=str, help="测试音频文件路径或目录")
    parser.add_argument("--batch", action="store_true", help="批量预测模式")
    parser.add_argument("--model_path", type=str, default="results/best_model.keras", help="模型文件路径")
    parser.add_argument("--label_encoder_path", type=str, default="results/label_encoder.joblib", help="标签编码器文件路径")
    parser.add_argument("--interactive", action="store_true", help="交互式模式")
    
    args = parser.parse_args()
    
    # 检查模型文件是否存在
    if not os.path.exists(args.model_path):
        print(f"错误：模型文件 {args.model_path} 不存在")
        exit(1)
    
    if not os.path.exists(args.label_encoder_path):
        print(f"错误：标签编码器文件 {args.label_encoder_path} 不存在")
        exit(1)
    
    # 创建预测器实例
    predictor = DialectPredictor(args.model_path, args.label_encoder_path)
    
    # 交互式模式
    if args.interactive:
        print("\n=== 方言识别预测系统 ===")
        print("输入 'exit' 退出程序")
        print("输入 'help' 查看帮助")
        
        while True:
            audio_path = input("\n请输入音频文件路径：").strip()
            
            if audio_path.lower() == 'exit':
                print("程序已退出")
                break
            
            if audio_path.lower() == 'help':
                print("帮助信息：")
                print("  - 输入音频文件的完整路径或相对路径")
                print("  - 支持的音频格式：OGG, WAV, MP3等librosa支持的格式")
                print("  - 音频长度建议为3秒左右")
                continue
            
            if not os.path.exists(audio_path):
                print(f"错误：文件 {audio_path} 不存在")
                continue
            
            if not os.path.isfile(audio_path):
                print(f"错误：{audio_path} 不是一个文件")
                continue
            
            # 进行预测
            start_time = time.time()
            print(f"正在预测音频文件：{audio_path}")
            predicted_dialect, confidence = predictor.predict_single(audio_path)
            end_time = time.time()
            
            if predicted_dialect is not None:
                print(f"预测结果：{predicted_dialect}")
                print(f"置信度：{confidence:.2f}%")
                print(f"预测时间：{end_time - start_time:.2f}秒")
            else:
                print("预测失败")
    
    # 命令行模式
    else:
        if not args.audio_path:
            print("错误：请指定音频文件路径或使用 --interactive 进入交互式模式")
            parser.print_help()
            exit(1)
        
        # 批量预测模式
        if args.batch:
            if os.path.isdir(args.audio_path):
                # 处理目录
                audio_files = [os.path.join(args.audio_path, f) for f in os.listdir(args.audio_path) \
                              if os.path.isfile(os.path.join(args.audio_path, f)) \
                              and f.lower().endswith(('.ogg', '.wav', '.mp3', '.flac', '.aac'))]
                
                print(f"\n批量预测模式：")
                print(f"目录：{args.audio_path}")
                print(f"找到 {len(audio_files)} 个音频文件")
                
                if len(audio_files) == 0:
                    print("错误：目录中没有找到音频文件")
                    exit(1)
                
                # 进行批量预测
                results = predictor.predict_batch(audio_files)
                
                # 输出结果
                print("\n预测结果汇总：")
                print("-" * 80)
                print(f"{'文件名':<50} {'预测方言':<10} {'置信度':<10}")
                print("-" * 80)
                
                for audio_path, result in results:
                    if result is not None and result[0] is not None:
                        predicted_dialect, confidence = result
                        print(f"{os.path.basename(audio_path):<50} {predicted_dialect:<10} {confidence:.2f}%")
                    else:
                        print(f"{os.path.basename(audio_path):<50} {'失败':<10} {'-':<10}")
                
                print("-" * 80)
            else:
                print("错误：批量预测模式需要指定一个目录")
                exit(1)
        
        # 单文件预测模式
        else:
            if not os.path.exists(args.audio_path):
                print(f"错误：音频文件 {args.audio_path} 不存在")
                exit(1)
            
            if not os.path.isfile(args.audio_path):
                print(f"错误：{args.audio_path} 不是一个文件")
                exit(1)
            
            # 进行预测
            start_time = time.time()
            print(f"正在预测音频文件：{args.audio_path}")
            predicted_dialect, confidence = predictor.predict_single(args.audio_path)
            end_time = time.time()
            
            if predicted_dialect is not None:
                print(f"预测结果：{predicted_dialect}")
                print(f"置信度：{confidence:.2f}%")
                print(f"预测时间：{end_time - start_time:.2f}秒")
            else:
                print("预测失败")
