import joblib

# 加载标签编码器
label_encoder = joblib.load('label_encoder.joblib')

# 查看标签映射关系
print("标签数量：", len(label_encoder.classes_))
print("\n完整标签映射关系：")
for i in range(len(label_encoder.classes_)):
    print(f"标签 {i}: {label_encoder.classes_[i]}")

# 查看所有类别
print("\n所有类别：")
print(label_encoder.classes_)
