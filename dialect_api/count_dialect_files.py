import os

# 方言目录路径
music_dir = '../data/music'

# 初始化方言计数字典
dialect_counts = {}

# 遍历所有方言目录
for dialect_dir in os.listdir(music_dir):
    dialect_path = os.path.join(music_dir, dialect_dir)
    
    # 跳过非目录文件
    if not os.path.isdir(dialect_path):
        continue
    
    # 跳过分类文档目录
    if dialect_dir == '分类文档':
        continue
    
    # 统计该方言目录下的.ogg文件数量
    file_count = 0
    for file in os.listdir(dialect_path):
        if file.endswith('.ogg'):
            file_count += 1
    
    dialect_counts[dialect_dir] = file_count

# 打印统计结果
print("方言文件数量统计：")
for dialect, count in sorted(dialect_counts.items()):
    print(f"{dialect}: {count}")

# 打印总计
print(f"\n总计：{sum(dialect_counts.values())} 个音频文件")

# 打印数量分布
print("\n数量分布：")
total = sum(dialect_counts.values())
for dialect, count in sorted(dialect_counts.items()):
    percentage = (count / total) * 100 if total > 0 else 0
    print(f"{dialect}: {count} ({percentage:.1f}%)")
