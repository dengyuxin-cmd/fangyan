from keras.models import load_model
import numpy as np

# 加载模型
model = load_model('best_model.keras')

# 查看模型的所有层
print("模型层结构：")
for i, layer in enumerate(model.layers):
    print(f"第 {i} 层：{layer.name} - {layer.__class__.__name__}")

# 查看模型的最后几层
print("\n最后5层：")
for i in range(-5, 0):
    layer = model.layers[i]
    print(f"第 {len(model.layers) + i} 层：{layer.name} - {layer.__class__.__name__}")

# 获取最后一层的权重
last_layer = model.layers[-1]
if hasattr(last_layer, 'get_weights'):
    weights, biases = last_layer.get_weights()
    print(f"\n最后一层权重形状：{weights.shape}")
    print(f"最后一层偏置形状：{biases.shape}")
    
    # 打印权重的统计信息
    print("\n权重统计信息：")
    print(f"  最小值：{np.min(weights)}")
    print(f"  最大值：{np.max(weights)}")
    print(f"  平均值：{np.mean(weights)}")
    print(f"  标准差：{np.std(weights)}")
    
    # 打印偏置值
    print("\n偏置值：")
    for i, bias in enumerate(biases):
        print(f"  类别 {i}：{bias:.4f}")
    
    # 计算每个类别的总权重和
    print("\n每个类别的总权重和：")
    total_weights = np.sum(weights, axis=0)
    for i, total in enumerate(total_weights):
        print(f"  类别 {i}：{total:.4f}")
else:
    print("\n最后一层没有权重参数")
