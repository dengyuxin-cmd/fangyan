from keras.models import load_model
import joblib
import numpy as np
import librosa
import os

# 加载模型和标签编码器
model = load_model('best_model.keras')
label_encoder = joblib.load('label_encoder.joblib')

# 定义音频预处理函数
def preprocess_audio(audio_path):
    try:
        print(f"开始处理音频文件: {audio_path}")
        print(f"文件存在: {os.path.exists(audio_path)}")
        print(f"文件大小: {os.path.getsize(audio_path)} 字节")
        
        # 使用librosa加载音频，设置sr=16000（重采样），mono=True（单声道）
        y, sr = librosa.load(audio_path, sr=16000, mono=True, res_type='kaiser_best')
        print(f"音频加载成功，采样率: {sr}，长度: {len(y)} 样本")
        
        # 确保音频长度至少为3秒（16000 * 3 = 48000样本）
        target_length = 48000  # 3秒
        print(f"目标长度: {target_length} 样本")
        if len(y) < target_length:
            y = np.pad(y, (0, target_length - len(y)))
            print(f"音频太短，已填充到目标长度: {len(y)} 样本")
        else:
            y = y[:target_length]
            print(f"音频太长，已截取到目标长度: {len(y)} 样本")
        
        # 提取MFCC特征
        print("开始提取MFCC特征...")
        n_fft = 2048
        hop_length = 512
        n_mfcc = 128
        
        mfccs = librosa.feature.mfcc(
            y=y, 
            sr=sr, 
            n_mfcc=n_mfcc, 
            n_fft=n_fft, 
            hop_length=hop_length,
            win_length=n_fft,
            window='hann',
            center=True,
            pad_mode='reflect'
        )
        print(f"MFCC特征形状: {mfccs.shape}")
        
        # 确保特征图形状匹配模型期望的128x94
        if mfccs.shape[0] != 128 or mfccs.shape[1] != 94:
            if mfccs.shape[0] < 128:
                mfccs = np.pad(mfccs, ((0, 128 - mfccs.shape[0]), (0, 0)), mode='constant')
            else:
                mfccs = mfccs[:128, :]
            
            if mfccs.shape[1] < 94:
                mfccs = np.pad(mfccs, ((0, 0), (0, 94 - mfccs.shape[1])), mode='constant')
            else:
                mfccs = mfccs[:, :94]
            
            print(f"调整后MFCC特征形状: {mfccs.shape}")
        
        # 调整形状以适应模型输入：(1, 128, 94, 1)
        features = mfccs.reshape(1, mfccs.shape[0], mfccs.shape[1], 1)
        print(f"最终输入形状: {features.shape}")
        
        return features
    except Exception as e:
        print(f"音频预处理错误: {e}")
        import traceback
        traceback.print_exc()
        raise

# 测试文件路径
test_files = [
    '../data/music/官话/17367.ogg',
    '../data/music/吴语/38040.ogg',
    '../data/music/粤语/37374.ogg'
]

# 测试每个文件
for test_file in test_files:
    print(f"\n=== 测试文件: {test_file} ===")
    
    # 预处理音频
    features = preprocess_audio(test_file)
    
    # 模型预测
    print("\n开始模型预测")
    prediction = model.predict(features)
    print(f"预测结果: {prediction}")
    print(f"预测结果形状: {prediction.shape}")
    print(f"预测结果详细信息: {prediction[0]}")
    
    # 获取预测标签和方言
    predicted_label = np.argmax(prediction)
    print(f"预测标签: {predicted_label}")
    dialect = label_encoder.inverse_transform([predicted_label])[0]
    print(f"识别方言: {dialect}")
    
    # 计算置信度
    confidence = float(max(prediction[0])) * 100
    print(f"置信度: {confidence}%")
    
    # 查看所有类别的概率
    print("\n所有类别的概率:")
    for i, prob in enumerate(prediction[0]):
        print(f"{label_encoder.classes_[i]}: {prob * 100:.2f}%")
