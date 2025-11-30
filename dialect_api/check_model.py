from keras.models import load_model
import numpy as np

# 加载模型
model = load_model('best_model.keras')

# 查看模型结构
print("模型结构：")
model.summary()

# 查看输入形状
print("\n模型输入形状：")
print(model.input_shape)

# 查看模型的输出形状
print("\n模型输出形状：")
print(model.output_shape)